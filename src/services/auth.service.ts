import api, { setTokens, clearTokens } from '@/lib/api';

export interface LoginPayload {
  emailOrPhone: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: 'user' | 'landlord';
  city?: string;
}

/** Profil renvoyé par Google pour un nouvel utilisateur (le compte n'existe pas encore). */
export interface GoogleSignupProfile {
  email: string;
  name: string;
  avatar: string | null;
}

export type GoogleLoginResult =
  | { needsProfile: true; signupToken: string; profile: GoogleSignupProfile }
  | { needsProfile?: false; user: Record<string, unknown>; accessToken: string; refreshToken: string };

export const authService = {
  async sendCode(email: string) {
    return api.post('/auth/send-code', { email }, { auth: false });
  },

  async verifyEmailCode(email: string, code: string) {
    const res = await api.post('/auth/register', { verifyOnly: true, email, code }, { auth: false });
    return res.data;
  },

  async login(payload: LoginPayload) {
    const res = await api.post('/auth/login', payload, { auth: false });
    setTokens(res.data.accessToken, res.data.refreshToken);
    return res.data;
  },

  async register(payload: RegisterPayload) {
    const res = await api.post('/auth/register', payload, { auth: false });
    setTokens(res.data.accessToken, res.data.refreshToken);
    return res.data;
  },

  /** Connexion avec le jeton d'identité reçu de Google (compte existant → session ; sinon profil à compléter). */
  async googleLogin(credential: string): Promise<GoogleLoginResult> {
    const res = await api.post('/auth/google', { credential }, { auth: false });
    return res.data;
  },

  /** Crée le compte d'un nouvel utilisateur Google (numéro de téléphone obligatoire). */
  async googleComplete(payload: { signupToken: string; name: string; phone: string }) {
    const res = await api.post('/auth/google/complete', payload, { auth: false });
    return res.data as { user: Record<string, unknown>; accessToken: string; refreshToken: string };
  },

  async logout() {
    // Ferme seulement la session de cet appareil (les autres appareils restent connectés)
    const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;
    try { await api.post('/auth/logout', refreshToken ? { refreshToken } : undefined); } catch { /* ignore */ }
    clearTokens();
  },

  async getMe() {
    const res = await api.get('/auth/me');
    return res.data;
  },

  async forgotPassword(email: string) {
    return api.post('/auth/forgot-password', { email }, { auth: false });
  },

  async resetPassword(token: string, password: string, confirmPassword: string) {
    return api.post('/auth/reset-password', { token, password, confirmPassword }, { auth: false });
  },

  async uploadAvatar(file: File) {
    const fd = new FormData();
    fd.append('avatar', file);
    const res = await api.post('/users/profile/avatar', fd);
    return res.data as { avatar: string };
  },

  async updateProfile(data: { name?: string; phone?: string; city?: string; whatsapp?: string }) {
    const res = await api.put('/users/profile', data);
    return res.data;
  },

  async requestDeletion() {
    const res = await api.post('/users/request-deletion');
    return res.data;
  },

  async cancelDeletion() {
    const res = await api.post('/users/cancel-deletion');
    return res.data;
  },
};
