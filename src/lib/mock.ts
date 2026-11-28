// lib/mock.ts — Bascule mock / API réelle pour les services V2.1
//
// NEXT_PUBLIC_USE_MOCKS :
//   true (ou absent) : tout en données de démo (src/mocks/) ;
//   mixed            : routes livrées par le backend en réel (src/lib/liveEndpoints.ts), le reste en démo ;
//   false            : réel. Routes pas encore livrées : jamais de démo (sauf référentiels, voir notLivePolicy) —
//                      liste vide, contenu introuvable ou « bientôt disponible ».
import { NotLiveError, notLivePolicy } from './liveEndpoints';
import { ApiError } from './api';
import { tr } from '@/language/i18n';

export type ApiMode = 'mock' | 'mixed' | 'live';

const RAW_MODE = process.env.NEXT_PUBLIC_USE_MOCKS;
export const API_MODE: ApiMode = RAW_MODE === 'false' ? 'live' : RAW_MODE === 'mixed' ? 'mixed' : 'mock';
export const USE_MOCKS = API_MODE === 'mock';

const MOCK_LATENCY_MS = 350;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Exécute `mock` en mode démo, sinon `real`.
 * Le mock renvoie directement la donnée (équivalent de `res.data`).
 */
export async function withMock<T>(
  mock: () => T | Promise<T>,
  real: () => Promise<T>,
): Promise<T> {
  if (API_MODE !== 'mock') {
    try {
      return await real();
    } catch (err) {
      if (!(err instanceof NotLiveError)) throw err;
      if (API_MODE === 'live') return notLiveFallback(err, mock);
    }
  }
  await delay(MOCK_LATENCY_MS);
  return mock();
}

/** Message affiché pour une action dont le backend n'est pas encore livré (mode réel). */
/** Message (traduit à l'appel) d'une action dont le backend n'est pas encore livré. */
export const notAvailableMessage = () => tr('errors.code.NOT_AVAILABLE');

/** Mode réel, route pas encore livrée : référentiel de démo, résultat vide, 404 ou « bientôt disponible ». */
async function notLiveFallback<T>(err: NotLiveError, mock: () => T | Promise<T>): Promise<T> {
  switch (notLivePolicy(err.method, err.endpoint)) {
    case 'demo': return mock();
    case 'empty': return emptyLike(await mock());
    case 'notFound': throw new ApiError(tr('errors.code.NOT_FOUND'), 404, 'NOT_FOUND');
    default: throw new ApiError(notAvailableMessage(), 503, 'NOT_AVAILABLE');
  }
}

/**
 * Même forme que la réponse de démo, sans aucun contenu : listes vides, compteurs à 0, pages sans curseur.
 * Les textes et booléens (statuts, libellés) sont conservés : ils ne décrivent personne.
 */
export function emptyLike<T>(value: T): T {
  if (Array.isArray(value)) return [] as unknown as T;
  if (typeof value === 'number') return 0 as unknown as T;
  if (!value || typeof value !== 'object' || value instanceof Blob) return value;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) out[k] = k === 'nextCursor' ? null : emptyLike(v);
  return out as T;
}

export const toQuery = (params: object) =>
  Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== '' && v !== null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');
