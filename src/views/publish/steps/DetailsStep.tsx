'use client';

import { KeyboardEvent, useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { refLabel } from '@/language/i18n';

import { detectContactInfo, hasContactInfo } from '@/lib/messageSafety';
import type { CandidateDraftData, ListingDraftData, ServiceDraftData, SearchOptions } from '@/types';
import {
  Field, FieldGroup, NumberInput, SelectInput, TextArea, TextInput, ToggleChip, errorProps,
} from '@/components/ui/Form';
import type { FieldErrors } from '../schemas';
import { DistrictInput } from '@/components/ui/DistrictInput';
import type { StepProps } from './types';

const NO_BEDROOMS = ['terrain', 'bureau', 'commerce'];

function ContactWarning({ texts }: { texts: (string | undefined)[] }) {
  const { t } = useTranslation();
  if (!texts.some((s) => s && hasContactInfo(detectContactInfo(s)))) return null;
  return (
    <p className="flex gap-2 rounded-lg bg-caution-50 px-3 py-2 text-xs text-amber-900 sm:col-span-2">
      <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
      {t('publish.details.contactWarning')}
    </p>
  );
}

interface CommonProps {
  errors: FieldErrors;
  onData: (patch: Record<string, unknown>) => void;
  onBlur: (field: string) => void;
  options: SearchOptions | null;
}

/** Ville + quartier dépendant. */
function Location({ city, district, errors, onData, onBlur, options }: CommonProps & { city?: string; district?: string }) {
  const { t } = useTranslation();
  const districts = options?.cities.find((c) => c.name === city)?.districts ?? [];
  return (
    <>
      <Field label={t('search.f.city')} htmlFor="f-city" error={errors.city} required>
        <SelectInput {...errorProps('f-city', errors.city)} value={city ?? ''} onBlur={() => onBlur('city')}
          onChange={(e) => onData({ city: e.target.value || undefined, district: undefined })}>
          <option value="">{t('publish.choose')}</option>
          {options?.cities.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
        </SelectInput>
      </Field>
      <Field label={t('search.f.district')} htmlFor="f-district" hint={t('publish.details.districtHint')}>
        <DistrictInput id="f-district" city={city} value={district ?? ''} districts={districts} onChange={(v) => onData({ district: v })} />
      </Field>
    </>
  );
}

function ListingDetails({ l, ...p }: CommonProps & { l: ListingDraftData }) {
  const { t } = useTranslation();
  const { errors, onData, onBlur, options } = p;
  const toggleAmenity = (code: string) => {
    const cur = l.amenities ?? [];
    onData({ amenities: cur.includes(code) ? cur.filter((a) => a !== code) : [...cur, code] });
  };
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <FieldGroup label={`${t('search.f.transaction')} *`}>
        {(['location', 'vente'] as const).map((tx) => (
          <ToggleChip key={tx} active={l.transaction === tx}
            onClick={() => onData({ transaction: tx, priceUnit: tx === 'vente' ? 'total' : (l.priceUnit === 'nuit' ? 'nuit' : 'mois') })}>
            {t(`common.transaction.${tx}`)}
          </ToggleChip>
        ))}
        {errors.transaction && <p role="alert" className="w-full text-xs text-red-600">{errors.transaction}</p>}
      </FieldGroup>
      <Field label={t('search.f.propertyKind')} htmlFor="f-propertyKind" error={errors.propertyKind} required>
        <SelectInput {...errorProps('f-propertyKind', errors.propertyKind)} value={l.propertyKind ?? ''} onBlur={() => onBlur('propertyKind')}
          onChange={(e) => onData({ propertyKind: e.target.value || undefined })}>
          <option value="">{t('publish.choose')}</option>
          {options?.propertyKinds.map((k) => <option key={k.value} value={k.value}>{refLabel('propertyKind', k.value, k.label)}</option>)}
        </SelectInput>
      </Field>
      <Field label={t('publish.details.listingTitle')} htmlFor="f-title" error={errors.title} required className="sm:col-span-2" hint={t('publish.details.listingTitleHint')}>
        <TextInput {...errorProps('f-title', errors.title)} value={l.title ?? ''} maxLength={90}
          onChange={(e) => onData({ title: e.target.value || undefined })} onBlur={() => onBlur('title')} />
      </Field>
      <Field label={t('listing.description')} htmlFor="f-description" error={errors.description} required className="sm:col-span-2">
        <TextArea {...errorProps('f-description', errors.description)} value={l.description ?? ''} maxLength={3000} showCount
          onChange={(e) => onData({ description: e.target.value || undefined })} onBlur={() => onBlur('description')} />
      </Field>
      <ContactWarning texts={[l.title, l.description]} />
      <Location city={l.city} district={l.district} {...p} />
      <Field label={t('publish.details.price')} htmlFor="f-price" error={errors.price} required>
        <div className="flex gap-2">
          <NumberInput {...errorProps('f-price', errors.price)} step={5000} value={l.price} onValueChange={(v) => onData({ price: v })} onBlur={() => onBlur('price')} />
          {l.transaction !== 'vente' && (
            <SelectInput aria-label={t('publish.details.period')} value={l.priceUnit ?? 'mois'} onChange={(e) => onData({ priceUnit: e.target.value })} className="!w-32">
              <option value="mois">/ {t('common.unit.month')}</option>
              <option value="nuit">/ {t('common.unit.night')}</option>
            </SelectInput>
          )}
        </div>
      </Field>
      <Field label={t('publish.details.surface')} htmlFor="f-surface" error={errors.surface} required={l.propertyKind === 'terrain'}>
        <NumberInput {...errorProps('f-surface', errors.surface)} value={l.surface} onValueChange={(v) => onData({ surface: v })} onBlur={() => onBlur('surface')} />
      </Field>
      {!NO_BEDROOMS.includes(l.propertyKind ?? '') && (
        <>
          <Field label={t('search.f.bedrooms')} htmlFor="f-bedrooms" error={errors.bedrooms} required>
            <NumberInput {...errorProps('f-bedrooms', errors.bedrooms)} max={50} value={l.bedrooms} onValueChange={(v) => onData({ bedrooms: v })} onBlur={() => onBlur('bedrooms')} />
          </Field>
          <Field label={t('publish.details.bathrooms')} htmlFor="f-bathrooms" error={errors.bathrooms}>
            <NumberInput {...errorProps('f-bathrooms', errors.bathrooms)} max={50} value={l.bathrooms} onValueChange={(v) => onData({ bathrooms: v })} onBlur={() => onBlur('bathrooms')} />
          </Field>
        </>
      )}
      <FieldGroup label={t('search.f.options')} className="sm:col-span-2">
        {options?.amenities.map((a) => (
          <ToggleChip key={a.value} active={!!l.amenities?.includes(a.value)} onClick={() => toggleAmenity(a.value)}>{refLabel('amenity', a.value, a.label)}</ToggleChip>
        ))}
        <ToggleChip tone="trust" active={!!l.availableNow} onClick={() => onData({ availableNow: !l.availableNow })}>{t('search.f.availableNow')}</ToggleChip>
      </FieldGroup>
    </div>
  );
}

function SkillsInput({ value, onChange, error }: { value: string[]; onChange: (v: string[]) => void; error?: string }) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState('');
  const add = () => {
    const s = draft.trim().slice(0, 30);
    if (s && !value.includes(s) && value.length < 10) onChange([...value, s]);
    setDraft('');
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); }
  };
  return (
    <Field label={t('publish.details.skills')} htmlFor="f-skills" error={error} hint={t('publish.details.skillsHint')} className="sm:col-span-2">
      <div className="flex flex-wrap gap-2 rounded-lg border border-slate-200 bg-white p-2">
        {value.map((s) => (
          <span key={s} className="inline-flex items-center gap-1 rounded-full bg-perso-50 px-3 py-1 text-xs font-medium text-perso">
            {s}
            <button type="button" aria-label={t('publish.details.removeSkill', { skill: s })} onClick={() => onChange(value.filter((x) => x !== s))}><X className="w-3 h-3" /></button>
          </span>
        ))}
        <input id="f-skills" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} onBlur={add}
          disabled={value.length >= 10} className="flex-1 min-w-[140px] text-sm outline-none" placeholder={value.length ? '' : t('publish.details.addSkill')} />
      </div>
    </Field>
  );
}

function CandidateDetails({ c, ...p }: CommonProps & { c: CandidateDraftData }) {
  const { t } = useTranslation();
  const { errors, onData, onBlur } = p;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Field label={t('publish.v.label.profileTitle')} htmlFor="f-title" error={errors.title} required className="sm:col-span-2" hint={t('publish.details.profileTitleHint')}>
        <TextInput {...errorProps('f-title', errors.title)} value={c.title ?? ''} maxLength={90}
          onChange={(e) => onData({ title: e.target.value || undefined })} onBlur={() => onBlur('title')} />
      </Field>
      <Field label={t('publish.v.label.summary')} htmlFor="f-summary" error={errors.summary} required className="sm:col-span-2"
        hint={t('publish.details.summaryHint')}>
        <TextArea {...errorProps('f-summary', errors.summary)} value={c.summary ?? ''} maxLength={1500} showCount
          onChange={(e) => onData({ summary: e.target.value || undefined })} onBlur={() => onBlur('summary')} />
      </Field>
      <ContactWarning texts={[c.title, c.summary, c.training]} />
      <Location city={c.city} district={c.district} {...p} />
      <Field label={t('publish.details.experience')} htmlFor="f-experienceYears" error={errors.experienceYears} required>
        <NumberInput {...errorProps('f-experienceYears', errors.experienceYears)} max={60} value={c.experienceYears}
          onValueChange={(v) => onData({ experienceYears: v })} onBlur={() => onBlur('experienceYears')} />
      </Field>
      <Field label={t('search.f.availability')} htmlFor="f-availability" error={errors.availability} required>
        <SelectInput {...errorProps('f-availability', errors.availability)} value={c.availability ?? ''} onBlur={() => onBlur('availability')}
          onChange={(e) => onData({ availability: e.target.value || undefined })}>
          <option value="">{t('publish.choose')}</option>
          <option value="immediate">{t('search.f.avail.immediate')}</option>
          <option value="sous_15_jours">{t('search.f.avail.sous_15_jours')}</option>
          <option value="a_convenir">{t('publish.details.toAgree')}</option>
        </SelectInput>
      </Field>
      <Field label={t('publish.details.salary')} htmlFor="f-salaryMin" error={errors.salaryMin ?? errors.salaryMax} className="sm:col-span-2"
        hint={t('publish.details.salaryHint')}>
        <div className="flex items-center gap-2">
          <NumberInput {...errorProps('f-salaryMin', errors.salaryMin)} aria-label={t('publish.details.salaryMin')} placeholder={t('search.f.min')} step={5000}
            value={c.salaryMin} onValueChange={(v) => onData({ salaryMin: v })} onBlur={() => onBlur('salaryMin')} />
          <span className="text-slate-400">–</span>
          <NumberInput aria-label={t('publish.details.salaryMax')} placeholder={t('search.f.max')} step={5000} aria-invalid={errors.salaryMax ? true : undefined}
            value={c.salaryMax} onValueChange={(v) => onData({ salaryMax: v })} onBlur={() => onBlur('salaryMax')} />
        </div>
      </Field>
      <SkillsInput value={c.skills ?? []} onChange={(skills) => onData({ skills })} error={errors.skills} />
      <Field label={t('publish.details.training')} htmlFor="f-training" error={errors.training} className="sm:col-span-2" hint={t('publish.details.trainingHint')}>
        <TextInput {...errorProps('f-training', errors.training)} value={c.training ?? ''} maxLength={300}
          onChange={(e) => onData({ training: e.target.value || undefined })} onBlur={() => onBlur('training')} />
      </Field>
    </div>
  );
}

function ServiceDetails({ s, ...p }: CommonProps & { s: ServiceDraftData }) {
  const { t } = useTranslation();
  const { errors, onData, onBlur } = p;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Field label={t('publish.v.label.title')} htmlFor="f-title" error={errors.title} required className="sm:col-span-2" hint={t('publish.details.serviceTitleHint')}>
        <TextInput {...errorProps('f-title', errors.title)} value={s.title ?? ''} maxLength={90}
          onChange={(e) => onData({ title: e.target.value || undefined })} onBlur={() => onBlur('title')} />
      </Field>
      <Field label={t('publish.details.serviceDescription')} htmlFor="f-description" error={errors.description} required className="sm:col-span-2">
        <TextArea {...errorProps('f-description', errors.description)} value={s.description ?? ''} maxLength={2000} showCount
          onChange={(e) => onData({ description: e.target.value || undefined })} onBlur={() => onBlur('description')} />
      </Field>
      <ContactWarning texts={[s.title, s.description]} />
      <Field label={t('search.f.city')} htmlFor="f-city" error={errors.city} required>
        <SelectInput {...errorProps('f-city', errors.city)} value={s.city ?? ''} onBlur={() => onBlur('city')}
          onChange={(e) => onData({ city: e.target.value || undefined })}>
          <option value="">{t('publish.choose')}</option>
          {p.options?.cities.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
        </SelectInput>
      </Field>
      <Field label={t('publish.details.priceFrom')} htmlFor="f-priceFrom" error={errors.priceFrom} hint={t('publish.details.optional')}>
        <NumberInput {...errorProps('f-priceFrom', errors.priceFrom)} step={1000} value={s.priceFrom}
          onValueChange={(v) => onData({ priceFrom: v })} onBlur={() => onBlur('priceFrom')} />
      </Field>
    </div>
  );
}

/** Étape 3 : détails propres au type. */
export function DetailsStep({ draft, ...p }: StepProps) {
  if (draft.type === 'immobilier') return <ListingDetails l={draft.listing} {...p} />;
  if (draft.type === 'personnel') return <CandidateDetails c={draft.candidate} {...p} />;
  return <ServiceDetails s={draft.service} {...p} />;
}
