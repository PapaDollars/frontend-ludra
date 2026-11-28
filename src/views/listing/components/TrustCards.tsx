'use client';

import Link from 'next/link';
import { Trans, useTranslation } from 'react-i18next';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import URL from '@/utilis/url/url_front';
import type { ListingVerification } from '@/types';
import { Pill } from '@/components/ui/Pill';

const NOTARY_SEARCH = URL.v2.serviceCategory('professionnels_habilites');

/** "Avant de payer" — rappels anti-arnaque (M03), renforcés pour les terrains. */
export function SafetyNotice({ isLand }: { isLand: boolean }) {
  const { t } = useTranslation();
  return (
    <section className="rounded-2xl border border-amber-200 bg-caution-50 p-4">
      <h2 className="flex items-center gap-2 font-semibold text-caution mb-2">
        <AlertTriangle className="w-4 h-4" /> {t('listing.safety.title')}
      </h2>
      <ul className="space-y-1.5 text-sm text-amber-900">
        <li className="flex gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-caution shrink-0" />{t('listing.safety.visit')}</li>
        <li className="flex gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-caution shrink-0" />{t('listing.safety.noAdvance')}</li>
        <li className={isLand ? 'flex gap-2 font-semibold' : 'flex gap-2'}>
          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-caution shrink-0" />
          <span>
            <Trans i18nKey="listing.safety.land" components={{ pro: <Link href={NOTARY_SEARCH} className="underline font-medium" /> }} />
          </span>
        </li>
      </ul>
    </section>
  );
}

/** Avertissement renforcé affiché en tête de fiche pour un terrain (critère d'acceptation M03). */
export function LandWarning() {
  const { t } = useTranslation();
  return (
    <div role="note" className="flex gap-3 rounded-xl border border-amber-300 bg-caution-50 p-4 text-sm text-amber-900">
      <AlertTriangle className="w-5 h-5 text-caution shrink-0 mt-0.5" />
      <p>
        <strong>{t('listing.land.title')}</strong> {t('listing.land.text')}{' '}
        <Link href={NOTARY_SEARCH} className="underline font-medium">{t('listing.land.find')}</Link>
      </p>
    </div>
  );
}

/** Statuts des contrôles internes — les documents eux-mêmes ne sont jamais publics. */
export function DocumentsCard({ verification }: { verification: ListingVerification }) {
  const { t } = useTranslation();
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="flex items-center gap-2 font-semibold text-navy mb-1">
        <ShieldCheck className="w-4 h-4 text-brand" /> {t('listing.docs.title')}
      </h2>
      <p className="text-xs text-slate-500 mb-3">{t('listing.docs.status')}</p>
      <div className="flex flex-wrap gap-2 mb-3">
        <Pill tone={verification.identityVerified ? 'trust' : 'neutral-soft'}>
          {verification.identityVerified ? t('listing.docs.identityOk') : t('listing.docs.identityNo')}
        </Pill>
        <Pill tone={verification.propertyDocumented ? 'brand' : 'neutral-soft'}>
          {verification.propertyDocumented ? t('listing.docs.propertyOk') : t('listing.docs.propertyNo')}
        </Pill>
      </div>
      <p className="text-xs text-slate-400">{t('listing.docs.private')}</p>
    </section>
  );
}
