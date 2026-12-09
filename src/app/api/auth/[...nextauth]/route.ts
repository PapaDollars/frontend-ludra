import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

const API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Rafraîchir les données utilisateur toutes les 5 minutes
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

/** Utilisateur de la session NextAuth à partir du profil renvoyé par le backend. */
function toSessionUser(user: any, accessToken: string, refreshToken: string) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    avatar: user.avatar,
    emailVerified: user.emailVerified,
    phoneVerified: user.phoneVerified,
    city: user.city,
    whatsapp: user.whatsapp || null,
    adminPermissions: user.adminPermissions || [],
    archivedAt: user.archivedAt || null,
    accessToken,
    refreshToken,
  };
}

const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        emailOrPhone: { label: 'Email ou téléphone', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.emailOrPhone || !credentials?.password) return null;

        try {
          const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              emailOrPhone: credentials.emailOrPhone,
              password: credentials.password,
            }),
          });

          const data = await res.json();

          if (res.status === 403 && data?.code === 'ACCOUNT_DISABLED') {
            throw new Error('ACCOUNT_DISABLED:' + (data.message || 'Votre compte a été restreint.'));
          }

          // Erreur serveur (variable manquante, Firestore indisponible…) : ne pas la faire passer pour un mauvais mot de passe
          if (res.status >= 500) {
            console.error('[NextAuth] Erreur serveur au login:', res.status, data?.message);
            throw new Error('SERVER_UNAVAILABLE');
          }

          // Compte créé avec Google (sans mot de passe)
          if (res.status === 401 && data?.code === 'GOOGLE_ACCOUNT') throw new Error('GOOGLE_ACCOUNT');

          if (!res.ok || !data.success) {
            console.error('[NextAuth] Login échoué:', res.status, data?.message);
            return null;
          }

          return toSessionUser(data.data.user, data.data.accessToken, data.data.refreshToken);
        } catch (err) {
          // Messages destinés à l'écran de connexion : on les laisse passer
          if (err instanceof Error && (err.message.startsWith('ACCOUNT_DISABLED:') || err.message === 'SERVER_UNAVAILABLE' || err.message === 'GOOGLE_ACCOUNT')) throw err;
          console.error('[NextAuth] Erreur réseau vers le backend:', err);
          throw new Error('SERVER_UNAVAILABLE'); // backend injoignable (ex. en cours de réveil)
        }
      },
    }),
    /**
     * Session ouverte par le backend hors mot de passe (connexion Google) : le navigateur transmet les jetons
     * reçus de /auth/google ; on les vérifie en relisant le profil (/auth/me) avant de créer la session.
     */
    CredentialsProvider({
      id: 'backend-session',
      name: 'Backend session',
      credentials: {
        accessToken: { label: 'Access token', type: 'text' },
        refreshToken: { label: 'Refresh token', type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.accessToken || !credentials?.refreshToken) return null;
        try {
          const res = await fetch(`${API_URL}/auth/me`, { headers: { Authorization: `Bearer ${credentials.accessToken}` } });
          const data = await res.json().catch(() => null);
          if (res.status === 403 && data?.code === 'ACCOUNT_DISABLED') {
            throw new Error('ACCOUNT_DISABLED:' + (data.message || 'Votre compte a été restreint.'));
          }
          if (res.status >= 500) throw new Error('SERVER_UNAVAILABLE');
          if (!res.ok || !data?.success || !data.data?.id) return null;
          return toSessionUser(data.data, credentials.accessToken, credentials.refreshToken);
        } catch (err) {
          if (err instanceof Error && (err.message.startsWith('ACCOUNT_DISABLED:') || err.message === 'SERVER_UNAVAILABLE')) throw err;
          console.error('[NextAuth] Erreur réseau vers le backend:', err);
          throw new Error('SERVER_UNAVAILABLE');
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user, trigger }: any) {
      // Premier sign-in : initialiser tous les champs
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.phone = user.phone;
        token.avatar = user.avatar;
        token.emailVerified = user.emailVerified;
        token.phoneVerified = user.phoneVerified;
        token.city = user.city;
        token.whatsapp = user.whatsapp || null;
        token.adminPermissions = user.adminPermissions || [];
        token.archivedAt = user.archivedAt || null;
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.lastRefreshed = Date.now();
        return token;
      }

      // Rafraîchissement périodique depuis le backend (sans déconnexion)
      // `update()` côté client (ex. après réactivation d'un compte archivé) : relecture immédiate
      const elapsed = trigger === 'update' ? Infinity : Date.now() - (token.lastRefreshed as number || 0);
      if (elapsed > REFRESH_INTERVAL_MS) {
        try {
          const res = await fetch(`${API_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${token.accessToken}` },
          });
          if (res.ok) {
            const data = await res.json();
            if (data.success && data.data) {
              const fresh = data.data;
              token.role              = fresh.role              ?? token.role;
              token.adminPermissions  = fresh.adminPermissions  ?? token.adminPermissions;
              token.phone             = fresh.phone             ?? token.phone;
              token.avatar            = fresh.avatar            ?? token.avatar;
              token.city              = fresh.city              ?? token.city;
              token.whatsapp          = fresh.whatsapp          ?? token.whatsapp;
              token.emailVerified     = fresh.emailVerified     ?? token.emailVerified;
              token.phoneVerified     = fresh.phoneVerified     ?? token.phoneVerified;
              token.archivedAt        = fresh.archivedAt || null;
            }
          }
        } catch {
          // Échec silencieux : on garde les données existantes
        }
        token.lastRefreshed = Date.now();
      }

      return token;
    },

    async session({ session, token }: any) {
      session.user.id               = token.id;
      session.user.role             = token.role;
      session.user.phone            = token.phone;
      session.user.avatar           = token.avatar;
      session.user.emailVerified    = token.emailVerified;
      session.user.phoneVerified    = token.phoneVerified;
      session.user.city             = token.city;
      session.user.whatsapp         = token.whatsapp || null;
      session.user.adminPermissions = token.adminPermissions || [];
      session.user.archivedAt       = token.archivedAt || null;
      session.accessToken           = token.accessToken;
      session.refreshToken          = token.refreshToken;
      return session;
    },
  },

  pages: {
    signIn: '/auth/login',
    error: '/auth/login',
  },

  session: {
    strategy: 'jwt' as const,
    maxAge: 7 * 24 * 60 * 60, // 7 jours
  },

  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
