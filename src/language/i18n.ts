import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Textes fixes de l'interface, une source par zone (les clés commencent par le nom de la zone : t('feed.…')).
// Aucun appel réseau : seuls les contenus publiés passent par la traduction automatique (services/translation.service.ts).
import enBase from '@/language/en/translate.json';
import frBase from '@/language/fr/translate.json';
import enFeed from '@/language/en/feed.json';
import frFeed from '@/language/fr/feed.json';
import enListing from '@/language/en/listing.json';
import frListing from '@/language/fr/listing.json';
import enSearch from '@/language/en/search.json';
import frSearch from '@/language/fr/search.json';
import enMessages from '@/language/en/messages.json';
import frMessages from '@/language/fr/messages.json';
import enPublish from '@/language/en/publish.json';
import frPublish from '@/language/fr/publish.json';
import enAccount from '@/language/en/account.json';
import frAccount from '@/language/fr/account.json';
import enPersonnel from '@/language/en/personnel.json';
import frPersonnel from '@/language/fr/personnel.json';
import enServices from '@/language/en/services.json';
import frServices from '@/language/fr/services.json';
import enCertification from '@/language/en/certification.json';
import frCertification from '@/language/fr/certification.json';
import enReviews from '@/language/en/reviews.json';
import frReviews from '@/language/fr/reviews.json';
import enStatic from '@/language/en/static.json';
import frStatic from '@/language/fr/static.json';
import enPlans from '@/language/en/plans.json';
import frPlans from '@/language/fr/plans.json';
import enAdmin from '@/language/en/admin.json';
import frAdmin from '@/language/fr/admin.json';
import enComponents from '@/language/en/components.json';
import frComponents from '@/language/fr/components.json';

export const LANGUAGES = ['fr', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

/** Clé localStorage de la langue choisie (compatible avec l'ancienne détection i18next). */
export const LANGUAGE_STORAGE_KEY = 'i18nextLng';

const en = {
  ...enBase, feed: enFeed, listing: enListing, search: enSearch, messages: enMessages, publish: enPublish, account: enAccount,
  personnel: enPersonnel, services: enServices, certification: enCertification, reviews: enReviews, static: enStatic,
  plans: enPlans, admin: enAdmin, ui: enComponents,
};
const fr = {
  ...frBase, feed: frFeed, listing: frListing, search: frSearch, messages: frMessages, publish: frPublish, account: frAccount,
  personnel: frPersonnel, services: frServices, certification: frCertification, reviews: frReviews, static: frStatic,
  plans: frPlans, admin: frAdmin, ui: frComponents,
};

// Démarrage toujours en français (comme le rendu serveur) pour éviter les écarts d'hydratation ;
// la langue choisie est appliquée après montage par I18nProvider.
i18n
  .use(initReactI18next)
  .init({
    resources: { en: { translation: en }, fr: { translation: fr } },
    lng: 'fr',
    fallbackLng: 'fr',
    supportedLngs: [...LANGUAGES],
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });

/**
 * Langue préférée : celle que la personne a choisie avec le bouton FR/EN, sinon le français.
 * La langue du navigateur est volontairement ignorée : le français est la langue par défaut pour tous.
 */
export function preferredLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'fr' || saved === 'en') return saved;
  } catch { /* stockage indisponible */ }
  return 'fr';
}

export function setLanguage(lng: Language) {
  try { window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lng); } catch { /* stockage indisponible */ }
  i18n.changeLanguage(lng);
}

/** Langue courante de l'interface. */
export const currentLanguage = (): Language => (i18n.language?.startsWith('en') ? 'en' : 'fr');

/** Locale Intl de la langue courante (dates, nombres) — anglais au format britannique (jour/mois), comme au Cameroun. */
export const currentLocale = () => (currentLanguage() === 'en' ? 'en-GB' : 'fr-FR');

/** Traduction hors composant React (helpers, schémas) : à appeler au moment de l'affichage, jamais au chargement du module. */
export const tr = (key: string, options?: Record<string, unknown>) => i18n.t(key, options) as string;

export default i18n;

/**
 * Libellé d'un référentiel du backend (types de bien, équipements, métiers, catégories) dans la langue courante.
 * Accepte le code (« appartement ») ou le libellé français renvoyé par l'API (« Appartement ») ;
 * une valeur inconnue est renvoyée telle quelle.
 */
export type RefGroup = 'propertyKind' | 'amenity' | 'job' | 'serviceCategory';
export function refLabel(group: RefGroup, value: string | null | undefined, fallback?: string): string {
  if (!value) return fallback ?? '';
  const table = (fr as unknown as { ref: Record<RefGroup, Record<string, string>> }).ref[group];
  const code = table[value] !== undefined ? value : Object.keys(table).find((k) => table[k].toLowerCase() === value.toLowerCase());
  return code ? tr(`ref.${group}.${code}`) : (fallback ?? value);
}

/** Description d'une catégorie de services (référentiel), sinon celle renvoyée par l'API. */
export function serviceCategoryDescription(code: string, fallback?: string): string {
  const key = `ref.serviceCategoryDesc.${code}`;
  return i18n.exists(key) ? tr(key) : (fallback ?? '');
}

type PlanTexts = Record<string, { name: string; features: string[] }>;
const FR_PLANS = (fr as unknown as { plans: { data: PlanTexts } }).plans.data;

/**
 * Nom d'un plan dans la langue courante. Les noms viennent du backend (en français) : on les retrouve
 * par code, ou à défaut par leur nom français. Un nom inconnu (modifié côté serveur) est gardé tel quel.
 */
export function planLabel(name: string | null | undefined, code?: string | null): string {
  if (!name) return '';
  const key = code && FR_PLANS[code] ? code : Object.keys(FR_PLANS).find((c) => FR_PLANS[c].name === name);
  return key && FR_PLANS[key].name === name ? tr(`plans.data.${key}.name`) : name;
}

/** Avantages d'un plan : traduits seulement s'ils sont identiques à ceux par défaut (sinon texte du serveur). */
export function planFeatures(code: string, features: string[]): string[] {
  const base = FR_PLANS[code]?.features;
  if (!base || base.length !== features.length || base.some((f, i) => f !== features[i])) return features;
  return i18n.t(`plans.data.${code}.features`, { returnObjects: true }) as string[];
}
