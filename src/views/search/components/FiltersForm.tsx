'use client';

import { useTranslation } from 'react-i18next';
import type { CandidateFeedItem, SearchFilters, SearchOptions } from '@/types';
import { refLabel } from '@/language/i18n';
import { Field, FieldGroup, NumberInput, SelectInput, ToggleChip } from '@/components/ui/Form';

interface FiltersFormProps {
  value: SearchFilters;
  onChange: (next: SearchFilters) => void;
  options: SearchOptions | null;
  /** Préfixe des id (le formulaire existe en version desktop et bottom sheet). */
  idPrefix: string;
}

const BEDROOMS = [1, 2, 3, 4];
const EXPERIENCE = [1, 2, 5];
const AVAILABILITY: CandidateFeedItem['availability'][] = ['immediate', 'sous_15_jours'];

/** Panneau de filtres propre à chaque univers (M02, M10, M14). */
export function FiltersForm({ value: f, onChange, options, idPrefix }: FiltersFormProps) {
  const { t } = useTranslation();
  const set = (patch: Partial<SearchFilters>) => onChange({ ...f, ...patch });
  const id = (name: string) => `${idPrefix}-${name}`;
  const districts = options?.cities.find((c) => c.name === f.city)?.districts ?? [];

  const toggleAmenity = (code: string) => {
    const current = f.amenities ?? [];
    set({ amenities: current.includes(code) ? current.filter((a) => a !== code) : [...current, code] });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">
      {/* ── Communs ── */}
      <Field label={t('search.f.city')} htmlFor={id('city')}>
        <SelectInput id={id('city')} value={f.city ?? ''} onChange={(e) => set({ city: e.target.value || undefined, district: undefined })}>
          <option value="">{t('search.f.allCities')}</option>
          {options?.cities.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
        </SelectInput>
      </Field>
      <Field label={t('search.f.district')} htmlFor={id('district')}>
        <SelectInput id={id('district')} value={f.district ?? ''} disabled={!f.city} onChange={(e) => set({ district: e.target.value || undefined })}>
          <option value="">{f.city ? t('search.f.allDistricts') : t('search.f.cityFirst')}</option>
          {districts.map((d) => <option key={d} value={d}>{d}</option>)}
        </SelectInput>
      </Field>

      {f.universe === 'immobilier' && (
        <>
          <Field label={t('search.f.transaction')} htmlFor={id('transaction')}>
            <SelectInput id={id('transaction')} value={f.transaction ?? ''} onChange={(e) => set({ transaction: (e.target.value || undefined) as SearchFilters['transaction'] })}>
              <option value="">{t('search.f.rentOrSale')}</option>
              <option value="location">{t('common.transaction.location')}</option>
              <option value="vente">{t('common.transaction.vente')}</option>
            </SelectInput>
          </Field>
          <Field label={t('search.f.propertyKind')} htmlFor={id('kind')}>
            <SelectInput id={id('kind')} value={f.propertyKind ?? ''} onChange={(e) => set({ propertyKind: (e.target.value || undefined) as SearchFilters['propertyKind'] })}>
              <option value="">{t('search.f.allKinds')}</option>
              {options?.propertyKinds.map((k) => <option key={k.value} value={k.value}>{refLabel('propertyKind', k.value, k.label)}</option>)}
            </SelectInput>
          </Field>
          <Field label={t('search.f.budget')} htmlFor={id('budget-min')}>
            <div className="flex items-center gap-2">
              <NumberInput id={id('budget-min')} aria-label={t('search.f.budgetMin')} placeholder={t('search.f.min')} step={5000} value={f.budgetMin} onValueChange={(v) => set({ budgetMin: v })} />
              <span className="text-slate-400">–</span>
              <NumberInput aria-label={t('search.f.budgetMax')} placeholder={t('search.f.max')} step={5000} value={f.budgetMax} onValueChange={(v) => set({ budgetMax: v })} />
            </div>
          </Field>
          <Field label={t('search.f.surface')} htmlFor={id('surface')}>
            <NumberInput id={id('surface')} placeholder={t('search.f.surfaceExample')} step={10} value={f.surfaceMin} onValueChange={(v) => set({ surfaceMin: v })} />
          </Field>
          <FieldGroup label={t('search.f.bedrooms')} className="sm:col-span-2">
            {BEDROOMS.map((n) => (
              <ToggleChip key={n} active={f.bedroomsMin === n} onClick={() => set({ bedroomsMin: f.bedroomsMin === n ? undefined : n })}>
                {n}+
              </ToggleChip>
            ))}
          </FieldGroup>
          <FieldGroup label={t('search.f.options')} className="sm:col-span-2">
            {options?.amenities.map((a) => (
              <ToggleChip key={a.value} active={!!f.amenities?.includes(a.value)} onClick={() => toggleAmenity(a.value)}>
                {refLabel('amenity', a.value, a.label)}
              </ToggleChip>
            ))}
            <ToggleChip tone="trust" active={!!f.availableNow} onClick={() => set({ availableNow: !f.availableNow })}>
              {t('search.f.availableNow')}
            </ToggleChip>
          </FieldGroup>
        </>
      )}

      {f.universe === 'personnel' && (
        <>
          <Field label={t('search.f.job')} htmlFor={id('job')}>
            <SelectInput id={id('job')} value={f.job ?? ''} onChange={(e) => set({ job: e.target.value || undefined })}>
              <option value="">{t('search.f.allJobs')}</option>
              {options?.jobs.map((j) => <option key={j.value} value={j.value}>{refLabel('job', j.value, j.label)}</option>)}
            </SelectInput>
          </Field>
          <Field label={t('search.f.availability')} htmlFor={id('availability')}>
            <SelectInput id={id('availability')} value={f.availability ?? ''} onChange={(e) => set({ availability: (e.target.value || undefined) as SearchFilters['availability'] })}>
              <option value="">{t('search.f.any')}</option>
              {AVAILABILITY.map((a) => <option key={a} value={a}>{t(`search.f.avail.${a}`)}</option>)}
            </SelectInput>
          </Field>
          <FieldGroup label={t('search.f.experience')} className="sm:col-span-2">
            {EXPERIENCE.map((n) => (
              <ToggleChip key={n} active={f.experienceMin === n} onClick={() => set({ experienceMin: f.experienceMin === n ? undefined : n })}>
                {t('search.f.years', { count: n })}+
              </ToggleChip>
            ))}
            <ToggleChip tone="trust" active={!!f.trainedOnly} onClick={() => set({ trainedOnly: !f.trainedOnly })}>
              {t('search.f.trainedOnly')}
            </ToggleChip>
          </FieldGroup>
        </>
      )}

      {f.universe === 'services' && (
        <Field label={t('search.f.category')} htmlFor={id('category')} className="sm:col-span-2">
          <SelectInput id={id('category')} value={f.category ?? ''} onChange={(e) => set({ category: e.target.value || undefined })}>
            <option value="">{t('search.f.allCategories')}</option>
            {options?.serviceCategories.map((c) => <option key={c.value} value={c.value}>{refLabel('serviceCategory', c.value, c.label)}</option>)}
          </SelectInput>
        </Field>
      )}

      <FieldGroup label={t('search.f.account')} className="sm:col-span-2">
        <ToggleChip tone="trust" active={!!f.verifiedOnly} onClick={() => set({ verifiedOnly: !f.verifiedOnly })}>
          {t('search.f.verifiedOnly')}
        </ToggleChip>
      </FieldGroup>
    </div>
  );
}
