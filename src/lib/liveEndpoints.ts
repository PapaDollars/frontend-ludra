// lib/liveEndpoints.ts — Routes déjà livrées par le backend (modes `mixed` et réel)
//
// Seules ces routes appellent l'API. Pour les autres (voir `withMock`) :
//   - mode `mixed` : données de démo ;
//   - mode réel (`false`) : jamais de données de démo, sauf les référentiels et chiffres listés dans
//     DEMO_ROUTES — liste vide, contenu introuvable ou « bientôt disponible » (voir `notLivePolicy`).
// Quand le backend livre un endpoint : l'ajouter ici.
//
// Les identifiants de démo utilisent un tiret (`pay-…`, `dr-…`, `cv-…`, `l-001`, `s-001`, `u-…`, `c-001`) et ceux du
// backend un tiret bas (`pay_…`, `dr_…`, `cv_…`) ou un id Firebase : chaque objet reste ainsi
// sur la source qui l'a créé (un paiement de démo est suivi en démo, un brouillon réel en réel).

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface LiveRoute {
  method: Method;
  /** Chemin sans query string, ex. /^\/drafts\/[^/]+$/ */
  path: RegExp;
  /** Condition supplémentaire (query string, corps JSON). */
  when?: (query: URLSearchParams, body: Record<string, unknown> | null) => boolean;
}

const MOCK_ID = /^(pay|dr|cv|up|kd|l|s)-|^u-|^c-\d+$/;
/** Segment d'URL qui désigne un objet du backend (et non un objet de démo). */
const realId = (path: string, index: number) => {
  const seg = decodeURIComponent(path.split('/')[index] ?? '');
  return Boolean(seg) && !MOCK_ID.test(seg);
};

/** Identifiant créé par les données de démo (et non par le backend). */
export const isMockId = (id: string | null | undefined) => Boolean(id) && MOCK_ID.test(String(id));

/** Univers dont la publication est servie par le backend. */
const LIVE_UNIVERSES = ['personnel', 'immobilier', 'services'];
export const isLiveUniverse = (universe: string | null | undefined) => LIVE_UNIVERSES.includes(String(universe ?? ''));
/** Univers dont la recherche est servie par le backend (immobilier : annonces V1 en lecture seule). */
const SEARCH_UNIVERSES = ['personnel', 'immobilier', 'services'];
const liveUniverse = (q: URLSearchParams) => SEARCH_UNIVERSES.includes(q.get('universe') ?? '');

const ROUTES: (LiveRoute & { ids?: number[] })[] = [
  // ── Authentification et compte de base ──
  { method: 'POST', path: /^\/auth\/(send-code|register|login|refresh-token|forgot-password|reset-password|logout|google|google\/complete)$/ },
  { method: 'GET', path: /^\/auth\/me$/ },
  { method: 'PUT', path: /^\/users\/profile$/ },
  { method: 'POST', path: /^\/users\/(profile\/avatar|request-deletion|cancel-deletion|account\/(reactivate|purge|cancel-purge))$/ },
  { method: 'POST', path: /^\/contacts\/general$/ },

  // ── Notifications ──
  { method: 'GET', path: /^\/notifications$/ },
  { method: 'GET', path: /^\/me\/counters$/ },
  { method: 'POST', path: /^\/notifications\/(read-all|[^/]+\/read)$/ },

  // ── Feed et fiches annonces ──
  { method: 'GET', path: /^\/feed(\/suggested-accounts)?$/ },
  { method: 'GET', path: /^\/listings\/[^/]+$/, ids: [2] },

  // ── Autres services : catégories (nombre réel de prestataires) et fiches prestataires ──
  { method: 'GET', path: /^\/services\/categories$/ },
  { method: 'GET', path: /^\/services\/providers\/[^/]+$/, ids: [3] },

  // ── Préférences de notification et notifications push ──
  { method: 'GET', path: /^\/me\/preferences$/ },
  { method: 'PUT', path: /^\/me\/preferences$/ },
  { method: 'GET', path: /^\/push\/public-key$/ },
  { method: 'POST', path: /^\/push\/(subscribe|unsubscribe)$/ },

  // ── Mes annonces (annonces, services, profil candidat) ──
  { method: 'GET', path: /^\/me\/items$/ },
  { method: 'PATCH', path: /^\/me\/items\/[^/]+\/status$/, ids: [3] },
  { method: 'POST', path: /^\/me\/items\/[^/]+\/edit$/, ids: [3] },

  // ── Recherche (référentiels pour tous ; résultats pour les univers personnel et immobilier) ──
  { method: 'GET', path: /^\/search\/(options|suggestions)$/ },
  { method: 'GET', path: /^\/search(\/count)?$/, when: liveUniverse },

  // ── Placement du personnel ──
  { method: 'GET', path: /^\/candidates\/[^/]+$/, ids: [2] },
  { method: 'GET', path: /^\/me\/candidate-profile$/ },
  { method: 'GET', path: /^\/recruiter\/(access|shortlist|shortlist\/export)$/ },
  { method: 'POST', path: /^\/recruiter\/shortlist$/, when: (_q, b) => !MOCK_ID.test(String(b?.candidateId ?? '')) },
  { method: 'DELETE', path: /^\/recruiter\/shortlist\/[^/]+$/, ids: [3] },

  // ── Abonnements et paiements ──
  { method: 'GET', path: /^\/plans$/ },
  { method: 'GET', path: /^\/subscriptions\/me$/ },
  { method: 'POST', path: /^\/payments\/subscription$/ },
  { method: 'GET', path: /^\/payments\/[^/]+$/, ids: [2] },

  // ── Messagerie (texte) ──
  { method: 'GET', path: /^\/conversations$/ },
  { method: 'POST', path: /^\/conversations\/open$/, when: (_q, b) => !MOCK_ID.test(String(b?.recipientId ?? '')) && !MOCK_ID.test(String(b?.itemId ?? '')) },
  { method: 'GET', path: /^\/conversations\/[^/]+(\/messages)?$/, ids: [2] },
  { method: 'POST', path: /^\/conversations\/[^/]+\/(messages|read|block)$/, ids: [2] },
  { method: 'DELETE', path: /^\/conversations\/[^/]+\/block$/, ids: [2] },

  // ── Publication (brouillons personnel ; images) ──
  { method: 'GET', path: /^\/drafts$/ },
  { method: 'POST', path: /^\/drafts$/, when: (_q, b) => LIVE_UNIVERSES.includes(String(b?.type ?? '')) },
  { method: 'GET', path: /^\/drafts\/[^/]+$/, ids: [2] },
  { method: 'PATCH', path: /^\/drafts\/[^/]+$/, ids: [2] },
  { method: 'DELETE', path: /^\/drafts\/[^/]+$/, ids: [2] },
  { method: 'POST', path: /^\/drafts\/[^/]+\/publish$/, ids: [2] },
  { method: 'POST', path: /^\/uploads$/ },

  // ── Traduction des contenus publiés (Google Cloud Translation) ──
  { method: 'GET', path: /^\/translate\/status$/ },
  { method: 'POST', path: /^\/translate$/ },

  // ── Signalements (utilisateurs → file de modération) ──
  { method: 'POST', path: /^\/reports$/ },

  // ── Back-office ──
  { method: 'GET', path: /^\/admin\/(stats|users|proofs|payments|settings|audit|queue|reports)$/ },
  { method: 'POST', path: /^\/admin\/reports\/[^/]+\/decision$/, ids: [3] },
  { method: 'PUT', path: /^\/admin\/settings$/ },
  { method: 'PATCH', path: /^\/admin\/users\/[^/]+$/ },
  { method: 'POST', path: /^\/admin\/proofs\/[^/]+\/decision$/ },
  { method: 'POST', path: /^\/admin\/payments\/[^/]+\/reconcile$/, ids: [3] },
];

const parseBody = (body: unknown): Record<string, unknown> | null => {
  if (typeof body !== 'string') return null;
  try { return JSON.parse(body); } catch { return null; }
};

/** La route `method endpoint` (avec query string éventuelle) est-elle servie par le backend ? */
export function isLiveEndpoint(method: string, endpoint: string, body?: unknown): boolean {
  const [path, qs = ''] = endpoint.split('?');
  const query = new URLSearchParams(qs);
  const json = parseBody(body);
  return ROUTES.some((r) => r.method === method.toUpperCase()
    && r.path.test(path)
    && (r.ids ?? []).every((i) => realId(path, i))
    && (!r.when || r.when(query, json)));
}

/** Levée par le client API pour une route pas encore livrée ; `withMock` applique alors `notLivePolicy`. */
export class NotLiveError extends Error {
  constructor(public method: string, public endpoint: string) {
    super(`Route non livrée par le backend : ${method} ${endpoint}`);
    this.name = 'NotLiveError';
  }
}

// ── Mode réel : que faire d'une route pas encore livrée ? ──

/**
 * Référentiels et chiffres gardés en démo en mode réel (décision produit : la plateforme ne doit pas paraître
 * vide). Uniquement des listes de référence et des compteurs publics, jamais de personnes, d'annonces ni d'avis.
 * Le back-office n'utilise jamais la démo : ses écrans sans backend restent vides.
 */
const DEMO_ROUTES: { method: Method; path: RegExp }[] = [
  { method: 'PATCH', path: /^\/me\/preferences$/ },
];

/** Fiches : sans backend, le contenu n'existe pas (404) plutôt qu'une fiche de démo. */
const DETAIL_ROUTES = [
  /^\/listings\/[^/]+(\/contact)?$/, /^\/services\/providers\/[^/]+$/, /^\/candidates\/[^/]+$/, /^\/payments\/[^/]+$/,
  /^\/me\/payments\/[^/]+$/, /^\/drafts\/[^/]+$/, /^\/conversations\/[^/]+$/, /^\/admin\/kyc\/[^/]+/,
];

export type NotLivePolicy = 'demo' | 'empty' | 'notFound' | 'unavailable';

/** Mode réel : `demo` (référentiel gardé), `empty` (lecture → résultat vide), `notFound` (fiche), `unavailable` (écriture). */
export function notLivePolicy(method: string, endpoint: string): NotLivePolicy {
  const path = endpoint.split('?')[0];
  const m = method.toUpperCase();
  if (DEMO_ROUTES.some((r) => r.method === m && r.path.test(path))) return 'demo';
  if (m !== 'GET') return 'unavailable';
  if (DETAIL_ROUTES.some((r) => r.test(path))) return 'notFound';
  return 'empty';
}
