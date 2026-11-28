// lib/kycRequirements.ts — Pièces requises par profil (M07). Le serveur applique les mêmes règles.
import type { KycDocumentType, KycDossier, KycProfile, KycStatus } from '@/types';
import { tr } from '@/language/i18n';

export interface KycRequirement {
  key: string;
  /** Libellés traduits (calculés à l'appel de requirementsFor). */
  label: string;
  hint: string;
  kind: 'document' | 'location';
  /** L'un de ces types suffit. */
  docTypes?: KycDocumentType[];
  /** Faces exigées (CNI). */
  sides?: ('recto' | 'verso')[];
}

const req = (key: string, textKey: string, rest: Omit<KycRequirement, 'key' | 'label' | 'hint'>): KycRequirement => ({
  key, label: tr(`certification.req.${textKey}.label`), hint: tr(`certification.req.${textKey}.hint`), ...rest,
});

export function requirementsFor(profile: KycProfile): KycRequirement[] {
  const identity = req('identity', 'identity', { kind: 'document', docTypes: ['identity'], sides: ['recto', 'verso'] });
  return profile === 'owner'
    ? [
      identity,
      req('property_proof', 'propertyProof', { kind: 'document', docTypes: ['property_proof'] }),
      req('location', 'ownerLocation', { kind: 'location' }),
    ]
    : [
      identity,
      req('professional', 'professional', { kind: 'document', docTypes: ['professional_card', 'mandate'] }),
      req('location', 'agentLocation', { kind: 'location' }),
    ];
}

export function isRequirementMet(req: KycRequirement, d: KycDossier): boolean {
  if (req.kind === 'location') return d.locations.length > 0;
  const docs = d.documents.filter((doc) => req.docTypes!.includes(doc.type) && doc.status !== 'rejected');
  return req.sides ? req.sides.every((s) => docs.some((doc) => doc.side === s)) : docs.length > 0;
}

export const missingRequirements = (d: KycDossier) =>
  d.profile ? requirementsFor(d.profile).filter((r) => !isRequirementMet(r, d)) : [];

/** Statuts où l'utilisateur peut modifier son dossier. */
export const KYC_EDITABLE: KycStatus[] = ['a_completer', 'rejete', 'expire'];

/** Libellé d'un statut de vérification, dans la langue de l'interface. */
export const kycStatusLabel = (status: KycStatus) => tr(`certification.status.${status}`);

export const KYC_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
export const KYC_MAX_BYTES = 10 * 1024 * 1024;
