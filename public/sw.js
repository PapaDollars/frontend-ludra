/* LudraHome — service worker.
 *  - Notifications push (téléphone et navigateur), envoyées par le backend (services/push.service.js) ;
 *  - Rend le site installable sur l'écran d'accueil (avec app/manifest.ts).
 * Aucune mise en cache : le site reste toujours à jour (pas de mode hors ligne pour l'instant).
 */

// Safari (iPhone, iPad, Mac) : chaque push DOIT afficher une notification, sinon l'abonnement est révoqué
const IS_SAFARI = /Safari/i.test(self.navigator.userAgent) && !/Chrome|Chromium|CriOS|Android|Edg/i.test(self.navigator.userAgent);

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { title: 'LudraHome', body: event.data && event.data.text() }; }
  const title = data.title || 'LudraHome';
  const options = {
    body: data.body || '',
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-96.png',
    data: { url: data.url || '/notifications' },
    tag: data.tag || undefined,
    renotify: Boolean(data.tag),
    silent: Boolean(data.silent),
    vibrate: data.silent ? undefined : [120, 60, 120],
    lang: 'fr',
  };

  event.waitUntil((async () => {
    // Site déjà ouvert et au premier plan : la page joue son propre son, pas de notification système en double
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const focused = windows.find((c) => c.focused && c.visibilityState === 'visible');
    if (focused) {
      focused.postMessage({ type: 'push', kind: data.kind, url: options.data.url });
      // Safari supprime l'abonnement si un push n'affiche aucune notification : on l'affiche, sans son
      if (!IS_SAFARI) return;
      options.silent = true;
      options.vibrate = undefined;
    }
    await self.registration.showNotification(title, options);
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || '/', self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    // Un onglet LudraHome est déjà ouvert : on l'amène au premier plan sur la bonne page
    for (const c of windows) {
      if (new URL(c.url).origin === self.location.origin && 'focus' in c) {
        await c.focus();
        if ('navigate' in c) await c.navigate(url).catch(() => undefined);
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});
