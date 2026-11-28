'use client';

import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { refLabel } from '@/language/i18n';
import type { CandidateDraftData, ListingDraftData, ServiceDraftData } from '@/types';
import { Field, SelectInput, TextInput, errorProps } from '@/components/ui/Form';
import { ChoiceCard } from '@/components/ui/ChoiceCard';
import type { StepProps } from './types';

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex gap-2 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700">
      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
      <span>{children}</span>
    </p>
  );
}

/** Étape 2 : statut immobilier / métier / catégorie de service. */
export function ProfileStep({ draft, errors, options, onData, onBlur }: StepProps) {
  const { t } = useTranslation();
  if (draft.type === 'immobilier') {
    const l: ListingDraftData = draft.listing;
    return (
      <div className="flex flex-col gap-4">
        <fieldset>
          <legend className="mb-3 text-sm font-semibold text-navy">{t('publish.profile.listingAs')}</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ChoiceCard name="role" value="owner" selected={l.publisherRole === 'owner'} onSelect={() => onData({ publisherRole: 'owner' })}
              title={t('publish.profile.owner')} description={t('publish.profile.ownerText')} />
            <ChoiceCard name="role" value="agent" selected={l.publisherRole === 'agent'} onSelect={() => onData({ publisherRole: 'agent' })}
              title={t('common.publisherKind.agent')} description={t('publish.profile.agentText')} />
          </div>
          {errors.publisherRole && <p role="alert" className="mt-2 text-xs text-red-600">{errors.publisherRole}</p>}
        </fieldset>
        {l.publisherRole === 'agent' && (
          <Field label={t('publish.profile.agency')} htmlFor="f-agencyName" error={errors.agencyName} required>
            <TextInput {...errorProps('f-agencyName', errors.agencyName)} value={l.agencyName ?? ''} maxLength={80}
              onChange={(e) => onData({ agencyName: e.target.value || undefined })} onBlur={() => onBlur('agencyName')} />
          </Field>
        )}
        <Note>
          {t('publish.profile.certifNote', { docs: l.publisherRole === 'agent' ? t('publish.profile.docsAgent') : t('publish.profile.docsOwner') })}
        </Note>
      </div>
    );
  }

  if (draft.type === 'personnel') {
    const c: CandidateDraftData = draft.candidate;
    return (
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-sm font-semibold text-navy">{t('publish.profile.whichJob')}</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {options?.jobs.map((j) => (
            <ChoiceCard key={j.value} name="job" value={j.value} selected={c.job === j.value} onSelect={() => onData({ job: j.value })} title={refLabel('job', j.value, j.label)} />
          ))}
        </div>
        {errors.job && <p role="alert" className="text-xs text-red-600">{errors.job}</p>}
        <Note>{t('publish.profile.candidateNote')}</Note>
      </fieldset>
    );
  }

  const s: ServiceDraftData = draft.service;
  return (
    <div className="flex flex-col gap-4">
      <Field label={t('publish.profile.category')} htmlFor="f-category" error={errors.category} required>
        <SelectInput {...errorProps('f-category', errors.category)} value={s.category ?? ''}
          onChange={(e) => onData({ category: e.target.value || undefined })} onBlur={() => onBlur('category')}>
          <option value="">{t('publish.choose')}</option>
          {options?.serviceCategories.map((c) => <option key={c.value} value={c.value}>{refLabel('serviceCategory', c.value, c.label)}</option>)}
        </SelectInput>
      </Field>
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-navy">{t('publish.profile.workAs')}</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <ChoiceCard name="structure" value="independant" selected={s.structure === 'independant'} onSelect={() => onData({ structure: 'independant' })}
            title={t('publish.profile.independent')} description={t('publish.profile.independentText')} />
          <ChoiceCard name="structure" value="entreprise" selected={s.structure === 'entreprise'} onSelect={() => onData({ structure: 'entreprise' })}
            title={t('publish.profile.company')} description={t('publish.profile.companyText')} />
        </div>
        {errors.structure && <p role="alert" className="mt-2 text-xs text-red-600">{errors.structure}</p>}
      </fieldset>
      {s.structure === 'entreprise' && (
        <Field label={t('publish.profile.companyName')} htmlFor="f-businessName" error={errors.businessName} required>
          <TextInput {...errorProps('f-businessName', errors.businessName)} value={s.businessName ?? ''} maxLength={80}
            onChange={(e) => onData({ businessName: e.target.value || undefined })} onBlur={() => onBlur('businessName')} />
        </Field>
      )}
      {s.category === 'professionnels_habilites' && (
        <Note>{t('publish.profile.regulatedNote')}</Note>
      )}
    </div>
  );
}
