'use client';

import { useTranslation } from 'react-i18next';
import type { SearchFilters, SearchOptions } from '@/types';
import { formatNumber } from '@/utilis/format';
import { Field, SelectInput, ToggleChip } from '@/components/ui/Form';

const SALARY_STEPS = [60000, 100000, 150000, 200000];

interface PersonnelFiltersProps {
  value: SearchFilters;
  onChange: (next: SearchFilters) => void;
  options: SearchOptions | null;
  idPrefix: string;
}

/** Filtres rapides M10 : ville, expérience, disponibilité, formation, salaire visé. */
export function PersonnelFilters({ value: f, onChange, options, idPrefix }: PersonnelFiltersProps) {
  const { t } = useTranslation();
  const set = (patch: Partial<SearchFilters>) => onChange({ ...f, ...patch });
  const id = (n: string) => `${idPrefix}-${n}`;
  return (
    <div className="flex flex-col gap-3">
      <Field label={t('search.f.city')} htmlFor={id('city')}>
        <SelectInput id={id('city')} value={f.city ?? ''} onChange={(e) => set({ city: e.target.value || undefined, district: undefined })} className="h-9">
          <option value="">{t('personnel.f.allF')}</option>
          {options?.cities.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
        </SelectInput>
      </Field>
      <Field label={t('personnel.f.experience')} htmlFor={id('exp')}>
        <SelectInput id={id('exp')} value={f.experienceMin ?? ''} onChange={(e) => set({ experienceMin: e.target.value ? Number(e.target.value) : undefined })} className="h-9">
          <option value="">{t('personnel.f.allF')}</option>
          {[1, 3, 5].map((n) => <option key={n} value={n}>{t('personnel.f.yearsPlus', { count: n })}</option>)}
        </SelectInput>
      </Field>
      <Field label={t('search.f.availability')} htmlFor={id('avail')}>
        <SelectInput id={id('avail')} value={f.availability ?? ''} onChange={(e) => set({ availability: (e.target.value || undefined) as SearchFilters['availability'] })} className="h-9">
          <option value="">{t('personnel.f.allF')}</option>
          <option value="immediate">{t('search.f.avail.immediate')}</option>
          <option value="sous_15_jours">{t('search.f.avail.sous_15_jours')}</option>
        </SelectInput>
      </Field>
      <Field label={t('personnel.f.salary')} htmlFor={id('salary')} hint={t('personnel.f.salaryHint')}>
        <SelectInput id={id('salary')} value={f.salaryMax ?? ''} onChange={(e) => set({ salaryMax: e.target.value ? Number(e.target.value) : undefined })} className="h-9">
          <option value="">{t('personnel.f.allM')}</option>
          {SALARY_STEPS.map((s) => <option key={s} value={s}>{t('personnel.f.upTo', { amount: formatNumber(s) })}</option>)}
        </SelectInput>
      </Field>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t('personnel.f.trainingVerification')}>
        <ToggleChip tone="trust" active={!!f.trainedOnly} onClick={() => set({ trainedOnly: !f.trainedOnly })}>{t('personnel.f.trained')}</ToggleChip>
        <ToggleChip tone="trust" active={!!f.verifiedOnly} onClick={() => set({ verifiedOnly: !f.verifiedOnly })}>{t('messages.view.identityVerified')}</ToggleChip>
      </div>
    </div>
  );
}
