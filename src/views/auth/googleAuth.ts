'use client';

/**
 * Connexion « Continuer avec Google » (Google Identity Services).
 * Variable : NEXT_PUBLIC_GOOGLE_CLIENT_ID (même ID client que GOOGLE_CLIENT_ID du backend). Vide = bouton masqué.
 */
import { signIn, getSession } from 'next-auth/react';
import { setTokens } from '@/lib/api';
import { tr } from '@/language/i18n';
import type { GoogleSignupProfile } from '@/services/auth.service';

export const GOOGLE_CLIENT_ID = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '').trim();
export const googleEnabled = () => !!GOOGLE_CLIENT_ID;

const SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
let scriptPromise: Promise<void> | null = null;

/** Charge le script Google une seule fois. */
export function loadGoogleScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('ssr'));
  if ((window as any).google?.accounts?.id) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const el = document.createElement('script');
      el.src = SCRIPT_SRC;
      el.async = true;
      el.defer = true;
      el.onload = () => resolve();
      el.onerror = () => { scriptPromise = null; el.remove(); reject(new Error('google-script')); };
      document.head.appendChild(el);
    });
  }
  return scriptPromise;
}

/** Navigateurs intégrés (Facebook, Instagram, WebView Android…) : Google y refuse la connexion. */
export function isInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /FBAN|FBAV|Instagram|Line\/|; wv\)|Snapchat|TikTok/i.test(navigator.userAgent);
}

// ── Nouvel utilisateur : données gardées le temps de demander le numéro ──

const SIGNUP_KEY = 'ludra.googleSignup';
const SIGNUP_TTL_MS = 25 * 60 * 1000; // le jeton du backend vit 30 min

export interface PendingGoogleSignup {
  signupToken: string;
  profile: GoogleSignupProfile;
  redirect: string | null;
  at: number;
}

export function savePendingSignup(data: Omit<PendingGoogleSignup, 'at'>) {
  sessionStorage.setItem(SIGNUP_KEY, JSON.stringify({ ...data, at: Date.now() }));
}

export function readPendingSignup(): PendingGoogleSignup | null {
  try {
    const raw = sessionStorage.getItem(SIGNUP_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as PendingGoogleSignup;
    if (!data?.signupToken || Date.now() - data.at > SIGNUP_TTL_MS) {
      clearPendingSignup();
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function clearPendingSignup() {
  try { sessionStorage.removeItem(SIGNUP_KEY); } catch { /* ignore */ }
}

/** Chemin interne uniquement (pas de redirection vers un autre site). */
export function safeRedirect(path: string | null | undefined): string | null {
  return path && path.startsWith('/') && !path.startsWith('//') && !path.startsWith('/auth') ? path : null;
}

/** Ouvre la session NextAuth avec les jetons renvoyés par le backend (connexion Google). */
export async function startBackendSession(accessToken: string, refreshToken: string): Promise<void> {
  const result = await signIn('backend-session', { accessToken, refreshToken, redirect: false });
  if (result?.error) {
    if (result.error.startsWith('ACCOUNT_DISABLED:')) throw new Error(result.error.replace('ACCOUNT_DISABLED:', ''));
    if (result.error === 'SERVER_UNAVAILABLE') throw new Error(tr('auth.serverUnavailable'));
    throw new Error(tr('auth.google.failed'));
  }
  const session = await getSession() as any;
  setTokens(session?.accessToken || accessToken, session?.refreshToken || refreshToken);
}
