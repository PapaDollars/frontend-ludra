import api from '@/lib/api';
import { USE_MOCKS } from '@/lib/mock';
import type { ApiResponse } from '@/types';

/**
 * Traduction des CONTENUS publiés (annonces, profils, messages) par le backend (Google Cloud Translation).
 * Les textes fixes de l'interface ne passent jamais par ici (fichiers translate.json, sans coût).
 *
 * - `isEnabled()` : une seule requête par session ; faux en mode démo ou sans clé Google côté backend.
 * - `translate()` : les demandes faites au même moment sont regroupées (20 textes max par requête)
 *   et chaque résultat est gardé en mémoire pour la session.
 */
export type ContentLanguage = 'fr' | 'en';
export type TranslationResult = { text: string; source: string | null; translated: boolean };

let enabled: Promise<boolean> | null = null;
const cache = new Map<string, Promise<TranslationResult>>();

type Pending = { text: string; resolve: (r: TranslationResult) => void; reject: (e: unknown) => void };
const queues: Record<string, Pending[]> = {};
const timers: Record<string, ReturnType<typeof setTimeout> | undefined> = {};
const BATCH = 20;
const MAX_CHARS = 9000;

async function flush(key: string, target: ContentLanguage, isPrivate: boolean) {
  const queue = queues[key] ?? [];
  queues[key] = [];
  timers[key] = undefined;
  while (queue.length) {
    const chunk: Pending[] = [];
    let chars = 0;
    while (queue.length && chunk.length < BATCH && chars + queue[0].text.length <= MAX_CHARS) {
      chars += queue[0].text.length;
      chunk.push(queue.shift()!);
    }
    if (!chunk.length) chunk.push(queue.shift()!); // texte isolé très long : le backend tranchera
    try {
      const res = await api.post<ApiResponse<{ translations: TranslationResult[] }>>('/translate', {
        texts: chunk.map((p) => p.text), target, private: isPrivate,
      });
      chunk.forEach((p, i) => p.resolve(res.data.translations[i]));
    } catch (err) {
      chunk.forEach((p) => p.reject(err));
    }
  }
}

export const translationService = {
  /** GET /translate/status — la traduction des contenus est-elle disponible ? */
  isEnabled(): Promise<boolean> {
    if (USE_MOCKS) return Promise.resolve(false);
    enabled ??= api.get<ApiResponse<{ enabled: boolean }>>('/translate/status')
      .then((r) => Boolean(r.data?.enabled))
      .catch(() => { enabled = null; return false; });
    return enabled;
  },

  /** POST /translate — `isPrivate` pour un message (jamais enregistré en base côté serveur). */
  translate(text: string, target: ContentLanguage, isPrivate = false): Promise<TranslationResult> {
    const id = `${target}|${isPrivate ? 1 : 0}|${text}`;
    const hit = cache.get(id);
    if (hit) return hit;
    const key = `${target}|${isPrivate ? 1 : 0}`;
    const p = new Promise<TranslationResult>((resolve, reject) => {
      (queues[key] ??= []).push({ text, resolve, reject });
      timers[key] ??= setTimeout(() => { void flush(key, target, isPrivate); }, 40);
    });
    p.catch(() => cache.delete(id)); // un échec pourra être retenté
    cache.set(id, p);
    return p;
  },
};
