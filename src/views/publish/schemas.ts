// Validation champ par champ du wizard (M06). Le serveur revalide tout à la publication.
import { z } from 'zod';
import type { PublishDraft, Universe } from '@/types';
import { tr } from '@/language/i18n';

// Messages traduits au moment de la validation (fonctions), jamais au chargement du module.
const m = (key: string, options?: Record<string, unknown>) => () => tr(`publish.v.${key}`, options);
const label = (key: string) => tr(`publish.v.label.${key}`);

const text = (key: string, min: number, max: number) =>
  z.string({ error: () => tr('publish.v.required', { label: label(key) }) })
    .trim()
    .min(min, { error: () => tr('publish.v.min', { label: label(key), count: min }) })
    .max(max, { error: () => tr('publish.v.max', { label: label(key), count: max }) });

const amount = (key: string) =>
  z.number({ error: m(`amount.${key}`) }).int({ error: m('integer') }).positive({ error: m('positive') });

const optAmount = z.number().int().positive({ error: m('positive') }).optional();
const city = z.string({ error: m('city') }).min(1, { error: m('city') });

const NO_BEDROOMS = ['terrain', 'bureau', 'commerce'];

// ── Immobilier ──
const listingProfile = z.object({
  publisherRole: z.enum(['owner', 'agent'], { error: m('publisherRole') }),
  agencyName: z.string().trim().max(80).optional(),
}).superRefine((v, ctx) => {
  if (v.publisherRole === 'agent' && !v.agencyName) {
    ctx.addIssue({ code: 'custom', path: ['agencyName'], message: tr('publish.v.agencyName') });
  }
});

const listingDetails = z.object({
  transaction: z.enum(['location', 'vente'], { error: m('transaction') }),
  propertyKind: z.enum(['appartement', 'studio', 'chambre', 'maison', 'villa', 'terrain', 'bureau', 'commerce'], { error: m('propertyKind') }),
  title: text('title', 10, 90),
  description: text('description', 30, 3000),
  city,
  district: z.string().optional(),
  price: amount('price'),
  priceUnit: z.enum(['mois', 'nuit', 'total'], { error: m('priceUnit') }),
  bedrooms: z.number().int().min(0).max(50, { error: m('max50') }).optional(),
  bathrooms: z.number().int().min(0).max(50, { error: m('max50') }).optional(),
  surface: z.number().positive({ error: m('surfaceInvalid') }).max(1_000_000).optional(),
  amenities: z.array(z.string()).optional(),
  availableNow: z.boolean().optional(),
}).superRefine((v, ctx) => {
  if (v.propertyKind === 'terrain' && v.surface === undefined) {
    ctx.addIssue({ code: 'custom', path: ['surface'], message: tr('publish.v.landSurface') });
  }
  if (v.propertyKind && !NO_BEDROOMS.includes(v.propertyKind) && v.bedrooms === undefined) {
    ctx.addIssue({ code: 'custom', path: ['bedrooms'], message: tr('publish.v.bedrooms') });
  }
});

// ── Personnel (profil candidat) ──
const candidateProfile = z.object({
  job: z.string({ error: m('job') }).min(1, { error: m('job') }),
});

const candidateDetails = z.object({
  title: text('profileTitle', 10, 90),
  summary: text('summary', 30, 1500),
  city,
  district: z.string().optional(),
  experienceYears: z.number({ error: m('experience') }).int().min(0).max(60, { error: m('max60') }),
  availability: z.enum(['immediate', 'sous_15_jours', 'a_convenir'], { error: m('availability') }),
  salaryMin: optAmount,
  salaryMax: optAmount,
  skills: z.array(z.string().max(30)).max(10, { error: m('skills') }).optional(),
  training: z.string().trim().max(300, { error: m('max300') }).optional(),
}).superRefine((v, ctx) => {
  if (v.salaryMin !== undefined && v.salaryMax !== undefined && v.salaryMin > v.salaryMax) {
    ctx.addIssue({ code: 'custom', path: ['salaryMax'], message: tr('publish.v.salaryRange') });
  }
});

// ── Autres services ──
const serviceProfile = z.object({
  category: z.string({ error: m('category') }).min(1, { error: m('category') }),
  structure: z.enum(['independant', 'entreprise'], { error: m('structure') }),
  businessName: z.string().trim().max(80).optional(),
}).superRefine((v, ctx) => {
  if (v.structure === 'entreprise' && !v.businessName) {
    ctx.addIssue({ code: 'custom', path: ['businessName'], message: tr('publish.v.businessName') });
  }
});

const serviceDetails = z.object({
  title: text('title', 10, 90),
  description: text('description', 30, 2000),
  city,
  priceFrom: optAmount,
});

const SCHEMAS = {
  immobilier: { profile: listingProfile, details: listingDetails },
  personnel: { profile: candidateProfile, details: candidateDetails },
  services: { profile: serviceProfile, details: serviceDetails },
} as const;

/** Nombre de photos par publication : 4 sans forfait, 8 avec un forfait actif (miroir du backend, drafts.service.js). */
export const MEDIA_MAX_FREE = 4;
export const MEDIA_MAX_PLAN = 8;

/** Règles photos d'une publication selon que le compte a un forfait actif (`hasPlan`). Profil candidat : 1 photo. */
export function mediaRules(type: Universe, hasPlan: boolean): { min: number; max: number; label: string } {
  const max = hasPlan ? MEDIA_MAX_PLAN : MEDIA_MAX_FREE;
  const more = hasPlan ? '' : tr('publish.media.withPlan', { count: MEDIA_MAX_PLAN });
  if (type === 'personnel') return { min: 0, max: 1, label: tr('publish.media.rulePersonnel') };
  if (type === 'immobilier') return { min: 1, max, label: tr('publish.media.ruleListing', { max, more }) };
  return { min: 0, max, label: tr('publish.media.ruleService', { max, more }) };
}

export type FieldErrors = Record<string, string>;

/** Données de l'univers du brouillon. */
export const dataOf = (d: PublishDraft) =>
  d.type === 'immobilier' ? d.listing : d.type === 'personnel' ? d.candidate : d.service;

/** Erreurs d'une étape (1 profil · 2 détails · 3 médias), indexées par nom de champ. */
export function validateStep(d: PublishDraft, step: number, hasPlan = false): FieldErrors {
  if (!d.type) return step === 0 ? {} : { type: tr('publish.v.type') };
  if (step === 3) {
    const { min, max } = mediaRules(d.type, hasPlan);
    if (d.media.length < min) return { media: tr('publish.v.mediaMin', { count: min }) };
    if (d.media.length > max) {
      const plan = !hasPlan && d.type !== 'personnel' ? tr('publish.v.mediaNoPlan', { count: MEDIA_MAX_PLAN }) : '';
      return { media: tr('publish.v.mediaMax', { count: max, plan, remove: d.media.length - max }) };
    }
    return {};
  }
  const schema = step === 1 ? SCHEMAS[d.type].profile : step === 2 ? SCHEMAS[d.type].details : null;
  if (!schema) return {};
  const res = schema.safeParse(dataOf(d));
  if (res.success) return {};
  const errors: FieldErrors = {};
  for (const issue of res.error.issues) {
    const key = String(issue.path[0] ?? 'form');
    errors[key] ??= issue.message;
  }
  return errors;
}

/** Première étape invalide (pour la validation finale), ou null. */
export function firstInvalidStep(d: PublishDraft, hasPlan = false): number | null {
  for (const step of [1, 2, 3]) if (Object.keys(validateStep(d, step, hasPlan)).length) return step;
  return null;
}

/** Étape d'un champ renvoyé en erreur par le serveur. */
export function stepOfField(d: PublishDraft, field: string): number {
  if (field === 'media') return 3;
  if (field === 'type') return 0;
  if (!d.type) return 0;
  return field in SCHEMAS[d.type].profile.shape ? 1 : 2;
}
