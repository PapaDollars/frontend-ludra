// lib/notifications.ts — Son des nouveaux messages et notifications push (téléphone et navigateur).
//
// - Le « ding » (public/sounds/dingdong_moderne.mp3) est joué quand un message arrive pendant que le site est ouvert,
//   si les notifications ET le son sont activés (Paramètres › Notifications).
// - Les notifications push passent par le service worker (public/sw.js) : elles arrivent même site fermé.
//   Le son d'une notification push est celui du téléphone (le navigateur ne permet pas un son personnalisé) ;
//   « son désactivé » ⇒ notification silencieuse.
import api from '@/lib/api';
import { USE_MOCKS } from '@/lib/mock';
import { accountService } from '@/services/account.service';
import type { ApiResponse, NotificationPreferences } from '@/types';

const SOUND_URL = '/sounds/dingdong_moderne.mp3';

// ─── Préférences (gardées en mémoire pour la session) ───────────────────────

let prefs: NotificationPreferences | null = null;
let loading: Promise<NotificationPreferences | null> | null = null;

/** Préférences de l'utilisateur connecté (une requête par session). */
export function loadNotificationPrefs(): Promise<NotificationPreferences | null> {
  loading ??= accountService.preferences().then((p) => { prefs = p; return p; }).catch(() => { loading = null; return null; });
  return loading;
}

/** À appeler après une modification dans Paramètres. */
export function setNotificationPrefsCache(p: NotificationPreferences | null) {
  prefs = p;
  loading = p ? Promise.resolve(p) : null;
}

const soundAllowed = () => !prefs || (prefs.channels.push !== false && prefs.sound !== false);

// ─── Son ─────────────────────────────────────────────────────────────────────

let audio: HTMLAudioElement | null = null;
let lastPlayed = 0;

/**
 * Joue le « ding » des nouveaux messages (au plus une fois toutes les 3 s).
 * Les navigateurs n'autorisent le son qu'après une première interaction avec la page : sinon, silence.
 */
export function playMessageSound() {
  if (typeof window === 'undefined' || !soundAllowed()) return;
  const now = Date.now();
  if (now - lastPlayed < 3000) return;
  lastPlayed = now;
  try {
    audio ??= new Audio(SOUND_URL);
    audio.currentTime = 0;
    void audio.play().catch(() => { /* lecture bloquée avant interaction : sans conséquence */ });
  } catch { /* Audio indisponible */ }
}

// ─── Push ────────────────────────────────────────────────────────────────────

export type PushState = 'unsupported' | 'needs_install' | 'unavailable' | 'denied' | 'off' | 'on';

const isIos = () => typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent);
export const isStandalone = () => typeof window !== 'undefined'
  && (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true);

export const pushSupported = () => typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

let publicKey: Promise<string | null> | null = null;
function getPublicKey(): Promise<string | null> {
  if (USE_MOCKS) return Promise.resolve(null);
  publicKey ??= api.get<ApiResponse<{ enabled: boolean; publicKey: string | null }>>('/push/public-key', { auth: false })
    .then((r) => (r.data.enabled ? r.data.publicKey : null))
    .catch(() => { publicKey = null; return null; });
  return publicKey;
}

/** Enregistre le service worker (nécessaire au push et à l'installation de l'application). */
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;
  try { return await navigator.serviceWorker.register('/sw.js', { scope: '/' }); } catch { return null; }
}

const toKey = (base64: string) => {
  const pad = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

async function currentSubscription(): Promise<PushSubscription | null> {
  const reg = await navigator.serviceWorker.getRegistration('/');
  return reg ? reg.pushManager.getSubscription() : null;
}

/** État du push sur cet appareil (pour Paramètres). */
export async function pushState(): Promise<PushState> {
  if (!pushSupported()) return isIos() && !isStandalone() ? 'needs_install' : 'unsupported';
  if (!(await getPublicKey())) return 'unavailable';
  if (Notification.permission === 'denied') return 'denied';
  return (await currentSubscription()) ? 'on' : 'off';
}

/** Résultat d'une activation : `dismissed` = le téléphone n'a pas affiché la demande ou elle a été fermée. */
export type EnableResult = PushState | 'dismissed';

const withTimeout = <T,>(p: Promise<T>, ms: number, label: string) => new Promise<T>((resolve, reject) => {
  const id = setTimeout(() => reject(new Error(label)), ms);
  p.then((v) => { clearTimeout(id); resolve(v); }, (e) => { clearTimeout(id); reject(e); });
});

/** Service worker enregistré ET actif (l'abonnement push échoue tant qu'il est en cours d'installation). */
async function activeRegistration(): Promise<ServiceWorkerRegistration> {
  await registerServiceWorker();
  return withTimeout(navigator.serviceWorker.ready, 15_000, 'service-worker-timeout');
}

/** Demande d'autorisation (ancienne forme à rappel encore utilisée par certains navigateurs). */
function askPermission(): Promise<NotificationPermission> {
  return new Promise((resolve) => {
    const r = Notification.requestPermission(resolve);
    if (r && typeof r.then === 'function') r.then(resolve, () => resolve(Notification.permission));
  });
}

async function subscribeThisDevice(key: string) {
  const reg = await activeRegistration();
  const sub = (await reg.pushManager.getSubscription())
    ?? (await withTimeout(reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(key) }), 20_000, 'subscribe-timeout'));
  await withTimeout(api.post('/push/subscribe', sub.toJSON()), 20_000, 'server-timeout');
}

/**
 * Demande l'autorisation puis abonne cet appareil. Renvoie le nouvel état ;
 * lève une erreur (message technique court) si l'abonnement échoue.
 */
export async function enablePush(): Promise<EnableResult> {
  if (!pushSupported()) return pushState();
  // La demande d'autorisation part AVANT toute attente (réseau…) : Safari et Samsung Internet ne l'acceptent
  // que pendant le clic de l'utilisateur, sinon ils l'ignorent sans rien afficher.
  const asking = Notification.permission === 'granted' ? Promise.resolve<NotificationPermission>('granted') : askPermission();
  // Certains téléphones ne répondent jamais à la demande (interface discrète de Chrome dans une appli installée) :
  // au bout de 30 s, on considère que la demande n'a pas été affichée.
  const permission = await withTimeout(asking, 30_000, 'permission-timeout').catch(() => Notification.permission);
  if (permission === 'denied') return 'denied';
  if (permission !== 'granted') return 'dismissed';
  const key = await withTimeout(getPublicKey(), 20_000, 'server-timeout').catch(() => null);
  if (!key) return 'unavailable';
  await subscribeThisDevice(key);
  return 'on';
}

/** Désabonne cet appareil (côté navigateur et serveur). */
export async function disablePush(): Promise<void> {
  if (!pushSupported()) return;
  const sub = await currentSubscription();
  if (!sub) return;
  await api.post('/push/unsubscribe', { endpoint: sub.endpoint }).catch(() => undefined);
  await sub.unsubscribe().catch(() => undefined);
}

/**
 * Après connexion : si les notifications sont activées et déjà autorisées sur cet appareil,
 * on (ré)enregistre l'abonnement (le serveur oublie ceux qui expirent). Aucune question posée ici.
 */
export async function syncPushSubscription() {
  if (!pushSupported() || Notification.permission !== 'granted') return;
  const p = await loadNotificationPrefs();
  if (p && p.channels.push === false) return;
  const key = await getPublicKey();
  if (!key) return;
  try {
    await subscribeThisDevice(key);
  } catch { /* silencieux : réessayé à la prochaine visite */ }
}
