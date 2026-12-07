import type { MetadataRoute } from 'next';

/**
 * Application installable (écran d'accueil du téléphone, ordinateur) : nom court « LudraHome »,
 * ouverture plein écran comme une application mobile. Servi sur /manifest.webmanifest.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'LudraHome',
    short_name: 'LudraHome',
    description: 'Logements, personnel de maison et prestataires au Cameroun : offres vérifiées, messagerie gratuite.',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#FFFFFF',
    theme_color: '#00117D',
    lang: 'fr',
    categories: ['lifestyle', 'business'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
