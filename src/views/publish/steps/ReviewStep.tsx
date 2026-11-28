'use client';

import { useTranslation } from 'react-i18next';
import { formatAmount, formatPrice } from '@/utilis/format';
import { refLabel, type RefGroup } from '@/language/i18n';
import type { FeedItem, PublishDraft, SearchOptions } from '@/types';
import { FeedCard } from '@/views/feed/components/FeedCard';

const label = (list: { value: string; label: string }[] | undefined, v?: string, group?: RefGroup) => {
  const fallback = list?.find((o) => o.value === v)?.label ?? v ?? '—';
  return group && v ? refLabel(group, v, fallback) : fallback;
};

/** Construit l'aperçu "tel qu'il apparaîtra dans le feed". */
function toPreview(d: PublishDraft, options: SearchOptions | null, name: string): FeedItem {
  const base = {
    id: 'preview', createdAt: new Date().toISOString(), isFavorite: false, sponsored: false,
    media: d.media.map(({ url, type }) => ({ url, type })),
  };
  if (d.type === 'immobilier') {
    const l = d.listing;
    return {
      ...base, universe: 'immobilier', title: l.title ?? '', city: l.city ?? '', district: l.district,
      publisher: { id: 'me', name, kind: l.publisherRole === 'agent' ? 'agent' : 'owner', verified: false },
      transaction: l.transaction ?? 'location', propertyKind: l.propertyKind ?? 'appartement',
      price: l.price ?? 0, priceUnit: l.priceUnit ?? 'mois', bedrooms: l.bedrooms, bathrooms: l.bathrooms, surface: l.surface,
      amenities: (l.amenities ?? []).map((a) => label(options?.amenities, a).toLowerCase()), availableNow: !!l.availableNow,
    };
  }
  if (d.type === 'personnel') {
    const c = d.candidate;
    return {
      ...base, universe: 'personnel', title: c.title ?? '', city: c.city ?? '', district: c.district,
      publisher: { id: 'me', name, kind: 'candidate', verified: false },
      job: label(options?.jobs, c.job), jobCode: c.job ?? '', experienceYears: c.experienceYears ?? 0,
      availability: c.availability ?? 'a_convenir', plan: 'gratuit', trained: false,
    };
  }
  const s = d.service;
  return {
    ...base, universe: 'services', title: s.title ?? '', city: s.city ?? '',
    publisher: { id: 'me', name: s.businessName || name, kind: 'provider', verified: false },
    category: s.category ?? '', categoryLabel: label(options?.serviceCategories, s.category),
    summary: (s.description ?? '').slice(0, 140), priceFrom: s.priceFrom, regulated: s.category === 'professionnels_habilites',
  };
}

function Rows({ rows, onEdit }: { rows: [string, string, number][]; onEdit: (step: number) => void }) {
  const { t } = useTranslation();
  return (
    <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
      {rows.map(([k, v, step]) => (
        <div key={k} className="flex items-start gap-3 px-4 py-2.5 text-sm">
          <dt className="w-36 shrink-0 text-slate-500">{k}</dt>
          <dd className="flex-1 text-navy break-words">{v || '—'}</dd>
          <button type="button" onClick={() => onEdit(step)} className="text-xs font-semibold text-brand hover:underline">{t('common.edit')}</button>
        </div>
      ))}
    </dl>
  );
}

interface ReviewStepProps {
  draft: PublishDraft;
  options: SearchOptions | null;
  userName: string;
  certified: boolean;
  onCertifiedChange: (v: boolean) => void;
  certifyError?: string;
  onEdit: (step: number) => void;
}

/** Étape 5 : aperçu, récapitulatif modifiable, engagement d'exactitude. */
export function ReviewStep({ draft, options, userName, certified, onCertifiedChange, certifyError, onEdit }: ReviewStepProps) {
  const { t } = useTranslation();
  const preview = toPreview(draft, options, userName || t('publish.review.you'));
  let rows: [string, string, number][] = [];
  if (draft.type === 'immobilier') {
    const l = draft.listing;
    rows = [
      [t('publish.review.status'), l.publisherRole === 'agent' ? `${t('common.publisherKind.agent')}${l.agencyName ? ` · ${l.agencyName}` : ''}` : t('publish.profile.owner'), 1],
      [t('publish.review.property'), `${t(`common.transaction.${l.transaction === 'vente' ? 'vente' : 'location'}`)} · ${label(options?.propertyKinds, l.propertyKind, 'propertyKind')}`, 2],
      [t('publish.review.place'), [l.district, l.city].filter(Boolean).join(', '), 2],
      [t('publish.review.price'), l.price !== undefined ? formatPrice(l.price, l.priceUnit) : '', 2],
      [t('publish.media.photos'), `${draft.media.length}`, 3],
    ];
  } else if (draft.type === 'personnel') {
    const c = draft.candidate;
    rows = [
      [t('search.f.job'), label(options?.jobs, c.job, 'job'), 1],
      [t('publish.review.place'), [c.district, c.city].filter(Boolean).join(', '), 2],
      [t('publish.review.salary'), c.salaryMin || c.salaryMax ? `${c.salaryMin ? formatAmount(c.salaryMin) : '…'} – ${c.salaryMax ? formatAmount(c.salaryMax) : '…'}` : '', 2],
      [t('publish.review.skills'), (c.skills ?? []).join(', '), 2],
      [t('publish.review.photo'), draft.media.length ? t('publish.review.yes') : t('publish.review.no'), 3],
    ];
  } else {
    const s = draft.service;
    rows = [
      [t('search.f.category'), label(options?.serviceCategories, s.category, 'serviceCategory'), 1],
      [t('publish.review.structure'), s.structure === 'entreprise' ? `${t('publish.profile.company')} · ${s.businessName ?? ''}` : t('publish.profile.independent'), 1],
      [t('search.f.city'), s.city ?? '', 2],
      [t('publish.review.rate'), s.priceFrom ? t('common.priceFrom', { price: formatAmount(s.priceFrom) }) : '', 2],
      [t('publish.media.photos'), `${draft.media.length}`, 3],
    ];
  }

  return (
    <div className="flex flex-col gap-5">
      <section aria-labelledby="preview-title">
        <h2 id="preview-title" className="mb-2 text-sm font-semibold text-navy">{t('publish.review.preview')}</h2>
        {/* inert : aperçu non interactif (ni clic, ni tabulation) */}
        <div className="select-none" ref={(el) => el?.setAttribute('inert', '')}>
          <FeedCard item={preview} onToggleSave={() => undefined} onShare={() => undefined} />
        </div>
      </section>
      <section aria-labelledby="recap-title">
        <h2 id="recap-title" className="mb-2 text-sm font-semibold text-navy">{t('publish.review.summary')}</h2>
        <Rows rows={rows} onEdit={onEdit} />
      </section>
      <div>
        <label className="flex items-start gap-3 text-sm text-navy cursor-pointer">
          <input type="checkbox" checked={certified} onChange={(e) => onCertifiedChange(e.target.checked)} className="mt-0.5 w-4 h-4 accent-brand"
            aria-invalid={certifyError ? true : undefined} aria-describedby={certifyError ? 'certify-error' : undefined} />
          <span>
            {t('publish.review.certify')}
          </span>
        </label>
        {certifyError && <p id="certify-error" role="alert" className="mt-1 text-xs text-red-600">{certifyError}</p>}
      </div>
    </div>
  );
}
