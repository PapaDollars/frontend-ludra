import { isLiveEndpoint, NotLiveError } from './liveEndpoints';
import i18n, { currentLanguage, tr } from '@/language/i18n';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
/** Mode mixte : seules les routes livrées par le backend partent sur le réseau (voir lib/mock.ts). */
// Modes `mixed` et réel : seules les routes livrées (liveEndpoints.ts) partent vers l'API.
const MIXED = ['mixed', 'false'].includes(process.env.NEXT_PUBLIC_USE_MOCKS ?? '');

/** Erreur HTTP de l'API : conserve le statut et le code métier éventuel. */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
    /** Erreurs de validation détaillées renvoyées par l'API (ex. 422). */
    public errors?: { field?: string; path?: string; msg?: string; message?: string }[],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Message d'erreur dans la langue de l'interface. Le backend répond en français : en anglais, on affiche
 * le texte du code métier (errors.code.*) ou, à défaut, celui du statut HTTP (errors.status.*).
 */
export function localizeApiMessage(message: string, status: number, code?: string): string {
  if (currentLanguage() === 'fr') return message;
  if (code && i18n.exists(`errors.code.${code}`)) return tr(`errors.code.${code}`);
  if (i18n.exists(`errors.status.${status}`)) return tr(`errors.status.${status}`);
  return status >= 500 ? tr('errors.status.500') : tr('errors.generic');
}

const fail = (message: string, status: number, code?: string, errors?: ApiError['errors']) =>
  new ApiError(localizeApiMessage(message, status, code), status, code, errors);

const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
};

export const setTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
};

export const clearTokens = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
};

export const ARCHIVE_PATH = '/compte/archive';

// Flag pour éviter plusieurs signOut simultanés
let isSigningOut = false;

/**
 * Déconnexion complète : vide localStorage + session NextAuth, puis page de connexion avec retour
 * sur la page en cours (`redirect`) et le message « session expirée » (`message=expired`).
 * Appelé quand la session ne peut plus être renouvelée (jeton expiré, révoqué, compte supprimé).
 */
async function forceSignOut(reason: 'expired' | 'disabled' = 'expired'): Promise<void> {
  if (isSigningOut) return;
  isSigningOut = true;
  clearTokens();
  try {
    const { signOut } = await import('next-auth/react');
    await signOut({ redirect: false });
  } catch { /* ignore */ }
  if (typeof window !== 'undefined') {
    const here = window.location.pathname + window.location.search;
    const back = here.startsWith('/auth') ? '' : `&redirect=${encodeURIComponent(here)}`;
    window.location.href = `/auth/login?message=${reason}${back}`;
  }
}

/** Une session NextAuth existe-t-elle (utilisateur qui se croit connecté) ? */
async function hasSession(): Promise<boolean> {
  try {
    const { getSession } = await import('next-auth/react');
    return Boolean(await getSession());
  } catch {
    return false;
  }
}

/** Jeton de renouvellement le plus récent : localStorage, sinon celui de la session NextAuth. */
async function currentRefreshToken(): Promise<string | null> {
  const stored = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;
  if (stored) return stored;
  try {
    const { getSession } = await import('next-auth/react');
    const session = await getSession() as any;
    return session?.refreshToken || null;
  } catch {
    return null;
  }
}

/**
 * Renouvelle le jeton d'accès. Une seule tentative à la fois : le serveur remplace le jeton de
 * renouvellement à chaque appel, donc des renouvellements parallèles s'annuleraient entre eux.
 * Renvoie le nouveau jeton, ou null si la session ne peut plus être renouvelée.
 */
let refreshing: Promise<string | null> | null = null;
function refreshAccessToken(): Promise<string | null> {
  refreshing ??= (async () => {
    const refreshToken = await currentRefreshToken();
    if (!refreshToken) return null;
    try {
      const res = await fetch(`${BASE_URL}/auth/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      setTokens(data.data.accessToken, data.data.refreshToken || refreshToken);
      return data.data.accessToken as string;
    } catch {
      return null; // réseau indisponible : la requête d'origine échouera normalement
    }
  })().finally(() => { setTimeout(() => { refreshing = null; }, 0); });
  return refreshing;
}

interface RequestOptions extends RequestInit {
  auth?: boolean;
  retry?: boolean;
}

async function request<T = any>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { auth = true, retry = true, ...fetchOptions } = options;
  const method = (fetchOptions.method ?? 'GET').toUpperCase();
  if (MIXED && !isLiveEndpoint(method, endpoint, fetchOptions.body)) throw new NotLiveError(method, endpoint);

  const headers: Record<string, string> = {
    ...(fetchOptions.body && !(fetchOptions.body instanceof FormData)
      ? { 'Content-Type': 'application/json' }
      : {}),
    ...(fetchOptions.headers as Record<string, string>),
  };

  const sentToken = auth ? getToken() : null;
  if (sentToken) headers['Authorization'] = `Bearer ${sentToken}`;

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (response.status === 403) {
    const errorData = await response.json();
    if (errorData.code === 'ACCOUNT_DISABLED') {
      forceSignOut('disabled');
      throw fail(errorData.message || tr('errors.code.ACCOUNT_DISABLED'), 403, errorData.code);
    }
    // Compte archivé (72 h après une demande de suppression) : écran de réactivation / suppression
    if (errorData.code === 'ACCOUNT_ARCHIVED' && typeof window !== 'undefined' && window.location.pathname !== ARCHIVE_PATH) {
      window.location.href = ARCHIVE_PATH;
    }
    throw fail(errorData.message || tr('errors.status.403'), 403, errorData.code);
  }

  // Session expirée : on renouvelle une fois ; si c'est impossible (ou si le serveur refuse encore), déconnexion.
  if (response.status === 401 && auth) {
    const newToken = retry ? await refreshAccessToken() : null;
    if (newToken) return request<T>(endpoint, { ...options, retry: false });
    // Visiteur jamais connecté (ni jeton ni session) : simple erreur, sans redirection
    if (!sentToken && !(await hasSession())) throw fail(tr('errors.status.401'), 401, 'UNAUTHORIZED');
    forceSignOut('expired');
    throw new Error(tr('errors.sessionExpired'));
  }

  const data = await response.json();

  if (!response.ok) {
    // Si le backend renvoie des erreurs de validation détaillées, les inclure
    if (data.errors && Array.isArray(data.errors) && data.errors.length > 0) {
      const details = data.errors.map((e: any) => e.msg || e.message || '').filter(Boolean).join(' • ');
      throw fail(details || data.message || `Erreur ${response.status}`, response.status, data.code, data.errors);
    }
    throw fail(data.message || `Erreur ${response.status}`, response.status, data.code);
  }

  return data;
}

/** Télécharge un fichier authentifié (ex. export CSV) sous forme de Blob. */
export async function downloadBlob(endpoint: string): Promise<Blob> {
  if (MIXED && !isLiveEndpoint('GET', endpoint)) throw new NotLiveError('GET', endpoint);
  const get = (token: string | null) => fetch(`${BASE_URL}${endpoint}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  let res = await get(getToken());
  if (res.status === 401) {
    const newToken = await refreshAccessToken();
    if (!newToken) { forceSignOut('expired'); throw new Error(tr('errors.sessionExpired')); }
    res = await get(newToken);
  }
  if (!res.ok) {
    let message = `Erreur ${res.status}`;
    try { message = (await res.json()).message ?? message; } catch { /* corps non JSON */ }
    throw new ApiError(message, res.status);
  }
  return res.blob();
}

export const api = {
  get: <T = any>(url: string, opts?: RequestOptions) =>
    request<T>(url, { method: 'GET', ...opts }),

  post: <T = any>(url: string, body?: any, opts?: RequestOptions) =>
    request<T>(url, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
      ...opts,
    }),

  put: <T = any>(url: string, body?: any, opts?: RequestOptions) =>
    request<T>(url, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body),
      ...opts,
    }),

  patch: <T = any>(url: string, body?: any, opts?: RequestOptions) =>
    request<T>(url, {
      method: 'PATCH',
      body: body instanceof FormData ? body : JSON.stringify(body),
      ...opts,
    }),

  delete: <T = any>(url: string, opts?: RequestOptions) =>
    request<T>(url, { method: 'DELETE', ...opts }),
};

export default api;
