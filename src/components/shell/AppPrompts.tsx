'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, Download, RefreshCw, Share, SquarePlus, X } from 'lucide-react';

import { useRole } from '@/hooks/useRole';
import {
  enablePush, isStandalone, loadNotificationPrefs, pushSupported, registerServiceWorker, syncPushSubscription,
} from '@/lib/notifications';

/** Évènement Chrome / Edge / Samsung permettant d'afficher la fenêtre d'installation au bon moment. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const INSTALL_DISMISSED = 'ludra.install.dismissed';
const INSTALLED = 'ludra.app.installed';
const PUSH_DISMISSED = 'ludra.push.dismissed';

const BUILD_ID = process.env.NEXT_PUBLIC_BUILD_ID || 'dev';
const VERSION_CHECK_MS = 10 * 60 * 1000;

/**
 * Nouvelle version déployée pendant que l'appli est ouverte ? Vérifié au retour sur l'appli (cas typique du
 * téléphone : appli restée en arrière-plan) et toutes les 10 min tant qu'elle est visible. Une requête légère,
 * sans base de données.
 */
function useNewVersion(): boolean {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    if (BUILD_ID === 'dev') return;
    let last = 0;
    const check = async () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < 60_000) return;
      last = Date.now();
      try {
        const r = await fetch('/api/version', { cache: 'no-store' });
        const { version } = await r.json();
        if (version && version !== BUILD_ID) {
          setAvailable(true);
          navigator.serviceWorker?.getRegistration('/').then((reg) => reg?.update()).catch(() => undefined);
        }
      } catch { /* hors ligne : on réessaiera */ }
    };
    const timer = setInterval(check, VERSION_CHECK_MS);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', check); window.removeEventListener('focus', check); };
  }, []);
  return available;
}

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string) => { try { localStorage.setItem(k, new Date().toISOString()); } catch { /* stockage indisponible */ } };

const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
const isIosSafari = () => isIos() && /safari/i.test(navigator.userAgent) && !/crios|fxios|edgios/i.test(navigator.userAgent);

/** En haut, juste sous la barre du haut (56 px mobile, 64 px grand écran ; à droite sur grand écran). */
function Banner({ icon, title, text, action, onClose, closeLabel }: {
  icon: React.ReactNode; title: string; text: React.ReactNode; action?: React.ReactNode; onClose: () => void; closeLabel: string;
}) {
  return (
    <div role="dialog" aria-live="polite" aria-label={title}
      className="fixed inset-x-3 top-16 md:top-20 md:inset-x-auto md:right-6 md:w-[380px] z-40 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
      <div className="flex items-start gap-3">
        <span className="shrink-0 w-10 h-10 rounded-xl bg-brand-50 text-brand flex items-center justify-center">{icon}</span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-navy text-sm">{title}</p>
          <div className="mt-0.5 text-xs text-slate-600">{text}</div>
          {action && <div className="mt-3">{action}</div>}
        </div>
        <button type="button" onClick={onClose} aria-label={closeLabel}
          className="shrink-0 -mr-1 -mt-1 w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-surface hover:text-navy">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/**
 * Propositions affichées dans le site (une seule à la fois) :
 *  1. installer l'application LudraHome sur l'écran d'accueil — visible jusqu'au clic sur la croix,
 *     jamais si l'application est déjà installée (ou ouverte depuis l'écran d'accueil) ;
 *  2. une fois connecté : activer les notifications (messages reçus même site fermé).
 * Enregistre aussi le service worker (installation + push) et resynchronise l'abonnement push après connexion.
 */
export function AppPrompts() {
  const { t } = useTranslation();
  const { isAuthenticated: signedIn, user } = useRole();
  const isAuthenticated = signedIn && !user?.archivedAt; // compte archivé : ni proposition, ni synchronisation
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [showInstall, setShowInstall] = useState<'native' | 'ios' | null>(null);
  const [showPush, setShowPush] = useState(false);

  // Service worker + proposition d'installation
  useEffect(() => {
    registerServiceWorker();
    if (isStandalone()) { write(INSTALLED); return; }
    if (read(INSTALL_DISMISSED)) return;
    if (isIosSafari()) { if (!read(INSTALLED)) setShowInstall('ios'); return; }
    // Le navigateur n'envoie cet évènement que si l'application n'est PAS installée : on l'affiche alors,
    // même si elle l'a été un jour (désinstallée depuis).
    const onPrompt = (e: Event) => { e.preventDefault(); setInstallEvent(e as InstallPromptEvent); setShowInstall('native'); };
    const onInstalled = () => { write(INSTALLED); setShowInstall(null); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled); };
  }, []);

  // Notifications : resynchronisation silencieuse, puis proposition si jamais demandé sur cet appareil
  useEffect(() => {
    if (!isAuthenticated || !pushSupported()) return;
    syncPushSubscription();
    if (Notification.permission !== 'default' || read(PUSH_DISMISSED)) return;
    loadNotificationPrefs().then((p) => { if (!p || p.channels.push !== false) setShowPush(true); });
  }, [isAuthenticated]);

  const closeInstall = () => { write(INSTALL_DISMISSED); setShowInstall(null); };
  const install = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    if (outcome === 'accepted') { write(INSTALLED); setShowInstall(null); }
  };
  const closePush = () => { write(PUSH_DISMISSED); setShowPush(false); };
  const newVersion = useNewVersion();
  const [updateClosed, setUpdateClosed] = useState(false);
  const activatePush = async () => { await enablePush().catch(() => undefined); closePush(); };

  // Prioritaire : une nouvelle version est en ligne
  if (newVersion && !updateClosed) {
    return (
      <Banner
        icon={<RefreshCw className="w-5 h-5" />}
        title={t('ui.update.title')}
        text={t('ui.update.text')}
        closeLabel={t('ui.close')}
        onClose={() => setUpdateClosed(true)}
        action={(
          <button type="button" onClick={() => window.location.reload()} className="h-9 px-4 rounded-lg bg-brand text-white text-sm font-semibold hover:bg-brand-700">
            {t('ui.update.button')}
          </button>
        )}
      />
    );
  }

  if (showInstall) {
    return (
      <Banner
        icon={<Download className="w-5 h-5" />}
        title={t('ui.install.title')}
        closeLabel={t('ui.close')}
        onClose={closeInstall}
        text={showInstall === 'ios' ? (
          <span className="inline-flex flex-wrap items-center gap-1">
            {t('ui.install.iosBefore')} <Share className="w-3.5 h-3.5 inline" aria-label={t('ui.install.share')} /> {t('ui.install.iosMiddle')}
            <SquarePlus className="w-3.5 h-3.5 inline" aria-hidden="true" /> <strong>{t('ui.install.iosAdd')}</strong>
          </span>
        ) : t('ui.install.text')}
        action={showInstall === 'native' && (
          <button type="button" onClick={install} className="h-9 px-4 rounded-lg bg-brand text-white text-sm font-semibold hover:bg-brand-700">
            {t('ui.install.button')}
          </button>
        )}
      />
    );
  }

  if (showPush) {
    return (
      <Banner
        icon={<Bell className="w-5 h-5" />}
        title={t('ui.pushPrompt.title')}
        text={t('ui.pushPrompt.text')}
        closeLabel={t('ui.close')}
        onClose={closePush}
        action={(
          <button type="button" onClick={activatePush} className="h-9 px-4 rounded-lg bg-brand text-white text-sm font-semibold hover:bg-brand-700">
            {t('ui.pushPrompt.button')}
          </button>
        )}
      />
    );
  }
  return null;
}
