import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { meService } from '@/services/me.service';
import type { MeCounters } from '@/types';
import { playMessageSound } from '@/lib/notifications';

const EMPTY: MeCounters = { unreadMessages: 0, unreadNotifications: 0 };
const POLL_MS = 30_000;
/** Évènement à émettre (window) pour relire les badges tout de suite, ex. après lecture d'une conversation. */
export const COUNTERS_REFRESH_EVENT = 'ludra:counters-refresh';

// Derniers compteurs relevés, partagés avec les autres éléments (ex. barre du bas mobile) sans requête de plus
let shared: MeCounters = EMPTY;
const subscribers = new Set<() => void>();
function publish(c: MeCounters) {
  if (c.unreadMessages === shared.unreadMessages && c.unreadNotifications === shared.unreadNotifications) return;
  shared = c;
  subscribers.forEach((fn) => fn());
}
const subscribe = (fn: () => void) => { subscribers.add(fn); return () => { subscribers.delete(fn); }; };

/** Lecture seule des badges relevés par useCounters (monté une fois, dans la barre du haut). */
export function useSharedCounters(): MeCounters {
  return useSyncExternalStore(subscribe, () => shared, () => EMPTY);
}

/**
 * Badges non lus du header : interrogés toutes les 30 s tant que l'onglet est visible,
 * au retour sur l'onglet, à chaque changement de page et à la demande (`refresh`).
 * Pas d'appel quand l'onglet est en arrière-plan (chaque appel coûte des lectures Firestore).
 */
export function useCounters(enabled: boolean) {
  const [counters, setCounters] = useState<MeCounters>(EMPTY);
  const pathname = usePathname();
  // Nombre de messages non lus au relevé précédent (null : premier relevé, jamais de son au chargement)
  const lastUnread = useRef<number | null>(null);

  const refresh = useCallback(() => {
    if (!enabled) return;
    meService.getCounters().then((c) => {
      // Nouveau message arrivé depuis le dernier relevé : « ding » (selon Paramètres › Notifications)
      if (lastUnread.current !== null && c.unreadMessages > lastUnread.current) playMessageSound();
      lastUnread.current = c.unreadMessages;
      setCounters(c);
      publish(c);
    }).catch(() => { /* silencieux : les badges ne sont pas critiques */ });
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    window.addEventListener(COUNTERS_REFRESH_EVENT, refresh);
    return () => window.removeEventListener(COUNTERS_REFRESH_EVENT, refresh);
  }, [enabled, refresh]);

  // Notification push reçue alors que le site est au premier plan (public/sw.js) : relevé immédiat
  useEffect(() => {
    if (!enabled || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    const onMessage = (e: MessageEvent) => { if (e.data?.type === 'push') refresh(); };
    navigator.serviceWorker.addEventListener('message', onMessage);
    return () => navigator.serviceWorker.removeEventListener('message', onMessage);
  }, [enabled, refresh]);

  useEffect(() => {
    if (!enabled) { setCounters(EMPTY); publish(EMPTY); lastUnread.current = null; return; }
    const id = setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, POLL_MS);
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onVisible); };
  }, [enabled, refresh]);

  useEffect(() => { refresh(); }, [refresh, pathname]);

  return { ...counters, refresh };
}
