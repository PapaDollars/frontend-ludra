'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { authService } from '@/services/auth.service';
import { currentLanguage } from '@/language/i18n';
import URL from '@/utilis/url/url_front';
import { AuthAlert } from './AuthUI';
import {
  GOOGLE_CLIENT_ID, googleEnabled, isInAppBrowser, loadGoogleScript,
  safeRedirect, savePendingSignup, startBackendSession,
} from '../googleAuth';

/**
 * Bouton officiel « Continuer avec Google » + séparateur « ou ».
 * Compte existant → session ouverte (la page appelante redirige quand la session devient « authenticated »).
 * Nouvel utilisateur → écran « Compléter mon profil » (numéro de téléphone) avant la création du compte.
 */
export default function GoogleSignIn({ redirectTo }: { redirectTo?: string | null }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const holder = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [inApp, setInApp] = useState(false);
  // Valeurs lues par le rappel Google (initialisé une seule fois)
  const redirectRef = useRef(redirectTo);
  redirectRef.current = redirectTo;

  const enabled = googleEnabled();

  useEffect(() => {
    if (!enabled) return;
    setInApp(isInAppBrowser());
    let cancelled = false;

    const onCredential = async (response: { credential?: string }) => {
      if (!response?.credential) return;
      setBusy(true);
      setError('');
      try {
        const result = await authService.googleLogin(response.credential);
        if (result.needsProfile) {
          savePendingSignup({ signupToken: result.signupToken, profile: result.profile, redirect: safeRedirect(redirectRef.current) });
          router.push(URL.auth.completeProfile);
          return;
        }
        await startBackendSession(result.accessToken, result.refreshToken);
      } catch (err) {
        setError(err instanceof Error && err.message ? err.message : t('auth.google.failed'));
        setBusy(false);
      }
    };

    const render = () => {
      const google = (window as any).google;
      const el = holder.current;
      if (cancelled || !el || !google?.accounts?.id) return;
      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: onCredential,
        ux_mode: 'popup',
        auto_select: false,
        cancel_on_tap_outside: true,
        itp_support: true,
        use_fedcm_for_button: true,
      });
      el.innerHTML = '';
      google.accounts.id.renderButton(el, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        logo_alignment: 'center',
        width: Math.min(400, Math.max(200, Math.floor(el.getBoundingClientRect().width))),
        locale: currentLanguage(),
      });
      setReady(true);
    };

    loadGoogleScript().then(render).catch(() => { if (!cancelled) { setError(t('auth.google.unavailable')); setReady(true); } });
    return () => { cancelled = true; };
  // Re-rendu du bouton quand la langue change (texte du bouton traduit par Google)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, i18n.language]);

  if (!enabled) return null;

  return (
    <div className="mb-5">
      {error && <AuthAlert>{error}</AuthAlert>}
      <div className="relative flex min-h-11 w-full items-center justify-center">
        <div ref={holder} className={busy ? 'pointer-events-none w-full opacity-40' : 'w-full'} style={{ colorScheme: 'light' }} />
        {(!ready || busy) && (
          <span className="absolute inset-0 flex items-center justify-center gap-2 text-sm text-slate-500" role="status">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            {busy ? t('auth.google.signingIn') : t('auth.google.loading')}
          </span>
        )}
      </div>
      {inApp && <p className="mt-2 text-center text-xs text-slate-500">{t('auth.google.inAppHint')}</p>}
      <div className="mt-5 flex items-center gap-3 text-xs uppercase tracking-wide text-slate-400" aria-hidden="true">
        <span className="h-px flex-1 bg-slate-200" />
        {t('auth.google.or')}
        <span className="h-px flex-1 bg-slate-200" />
      </div>
    </div>
  );
}
