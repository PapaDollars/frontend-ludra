import type { NextConfig } from "next";

/**
 * Anciennes routes supprimées au fil de la V2.1 (docs/V2.1_ROADMAP.md) :
 * redirection permanente pour ne pas casser les liens existants.
 */
const LEGACY_REDIRECTS = [
  // Étape 2 — Recherche & filtres (M02)
  { source: '/public/properties/list', destination: '/recherche' },
  // Étape 3 — Fiche détaillée (M03)
  { source: '/public/properties/detail/:id', destination: '/annonces/:id' },
  // Étape 5 — Publication (M06)
  { source: '/landlord/properties/add', destination: '/publier' },
  // Étape 6 — Devenir propriétaire → publication (choix Propriétaire/Agent) + certification (M06, M07)
  { source: '/application/become-landlord', destination: '/publier' },
  // Étape 10 — Mon compte (M15)
  { source: '/public/favorites', destination: '/compte/favoris' },
  { source: '/application/profile', destination: '/compte/parametres' },
  { source: '/landlord/dashboard', destination: '/compte' },
  { source: '/landlord/properties/list', destination: '/compte/annonces' },
  // Étape 11 — Back-office (M16)
  { source: '/admin/logs', destination: '/admin/journal' },
  { source: '/admin/users/:path*', destination: '/admin/utilisateurs' },
  { source: '/admin/properties/:path*', destination: '/admin/annonces' },
  // Étape 12 — Pages secondaires (§3.1)
  { source: '/public/about', destination: '/a-propos' },
  { source: '/public/contact', destination: '/aide' },
];

/**
 * En-têtes de sécurité (toutes les pages).
 * La Content-Security-Policy n'autorise les scripts que depuis le site lui-même et les appels réseau que vers
 * le site et l'API : un script injecté ne peut ni se charger depuis un autre domaine, ni envoyer des données ailleurs.
 * `'unsafe-inline'` reste nécessaire aux scripts que Next.js insère dans la page (sinon il faudrait des nonces,
 * donc un rendu dynamique de chaque page). En développement, `'unsafe-eval'` et le WebSocket du rechargement à chaud.
 */
const isDev = process.env.NODE_ENV !== 'production';
const apiOrigin = (() => {
  try { return new URL(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').origin; } catch { return ''; }
})();

// Connexion « Continuer avec Google » (Google Identity Services) : script, styles, iframe du bouton et appels.
const GOOGLE_GSI = 'https://accounts.google.com/gsi/';

const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} ${GOOGLE_GSI}client`,
  `style-src 'self' 'unsafe-inline' ${GOOGLE_GSI}style`,
  `frame-src 'self' ${GOOGLE_GSI}`,
  // Photos des annonces (Cloudinary), avatars, aperçus locaux avant envoi
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${apiOrigin} ${GOOGLE_GSI}${isDev ? ' ws: wss:' : ''}`,
  "media-src 'self' blob: https:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: CSP },
  // Le site ne peut pas être affiché dans une iframe d'un autre site (clickjacking)
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Géolocalisation autorisée pour le site lui-même (point carte de la certification) ; le reste coupé
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), payment=(), usb=(), geolocation=(self)' },
  ...(isDev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }]),
];

const nextConfig: NextConfig = {
  // Identifiant de la version déployée (commit Vercel, sinon date du build) : sert à proposer « Actualiser »
  // quand une nouvelle version est en ligne pendant que l'appli est ouverte (api/version + AppPrompts).
  env: {
    NEXT_PUBLIC_BUILD_ID: process.env.VERCEL_GIT_COMMIT_SHA || process.env.VERCEL_DEPLOYMENT_ID || String(Date.now()),
  },
  async headers() {
    return [{ source: '/:path*', headers: SECURITY_HEADERS }];
  },
  // Dossier de compilation séparé pour un second serveur de test (ex. NEXT_DIST_DIR=.next-e2e) : ne touche pas au `.next` de `npm run dev`.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  eslint: {
    // Les erreurs ESLint n'empêcheront plus le build de production
    ignoreDuringBuilds: true,
  },
  async redirects() {
    return LEGACY_REDIRECTS.map((r) => ({ ...r, permanent: true }));
  },
};

export default nextConfig;
