'use client';

import Link from 'next/link';
import { Trans, useTranslation } from 'react-i18next';
import { Info, Scale, ShieldCheck } from 'lucide-react';

import { cn } from '@/utilis/utils';
import URL from '@/utilis/url/url_front';
import { formatAmount } from '@/utilis/format';
import type { ServiceCategory, ServiceFeedItem } from '@/types';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { Pill } from '@/components/ui/Pill';
import { Rating } from '@/components/ui/Rating';
import { useTranslatedText } from '@/components/ui/TranslatedText';

const TONE: Record<ServiceCategory['tone'], string> = {
  brand: 'bg-brand', service: 'bg-service', caution: 'bg-caution', perso: 'bg-perso', trust: 'bg-trust', navy: 'bg-navy', danger: 'bg-red-600',
};

export function CategoryBadge({ category, size = 'md' }: { category: Pick<ServiceCategory, 'initials' | 'tone'>; size?: 'md' | 'lg' }) {
  return (
    <span aria-hidden="true" className={cn('shrink-0 rounded-full text-white font-bold flex items-center justify-center', TONE[category.tone], size === 'lg' ? 'w-12 h-12 text-sm' : 'w-9 h-9 text-[11px]')}>
      {category.initials}
    </span>
  );
}

/** Rappel transverse M14 : aucune prestation garantie par LUDRA. */
export function NotGuaranteedNote({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <p className={cn('flex gap-2 rounded-xl bg-white border border-slate-200 px-4 py-3 text-xs text-slate-500', className)}>
      <Info className="w-4 h-4 shrink-0 text-brand" />
      <span>{t('services.notGuaranteed')}</span>
    </p>
  );
}

/** Professions réglementées : orientation uniquement, sans conseil juridique. */
export function RegulatedNote({ className }: { className?: string }) {
  return (
    <p role="note" className={cn('flex gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-xs text-brand-700', className)}>
      <Scale className="w-4 h-4 shrink-0" />
      <span><Trans i18nKey="services.regulatedNote" components={{ b: <strong /> }} /></span>
    </p>
  );
}

export function ServicesSafetyCard() {
  const { t } = useTranslation();
  const tips = [t('services.tips.quote'), t('services.tips.advance'), t('services.tips.land')];
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="font-semibold text-navy mb-3 flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-trust" /> {t('services.tips.title')}</h2>
      <ul className="space-y-2">
        {tips.map((tip) => (
          <li key={tip} className="flex items-start gap-2 text-sm text-slate-600"><span className="mt-1.5 w-2 h-2 rounded-full bg-trust shrink-0" />{tip}</li>
        ))}
      </ul>
    </section>
  );
}

/** Ligne prestataire : même logique de carte et de confiance que le reste de LUDRA. */
export function ProviderRow({ s }: { s: ServiceFeedItem }) {
  const { t } = useTranslation();
  const title = useTranslatedText(s.title);
  return (
    <article aria-label={s.publisher.name} className="flex items-start gap-3 bg-white md:rounded-2xl border-y md:border border-slate-200 p-4">
      <UserAvatar name={s.publisher.name} src={s.publisher.avatar} className="!bg-service-50 !text-service" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Link href={URL.v2.serviceProvider(s.id)} className="font-semibold text-navy hover:underline">{s.publisher.name}</Link>
          {s.publisher.verified && <Pill tone="trust-soft">{t('common.verified')}</Pill>}
          {s.regulated && <Pill tone="brand">{t('common.regulatedPro')}</Pill>}
        </div>
        <p className="text-sm text-slate-600 line-clamp-2">{title.text}</p>
        <p className="text-xs text-slate-500">{[s.district, s.city].filter(Boolean).join(', ')}{s.priceFrom !== undefined && ` · ${t('services.from', { price: formatAmount(s.priceFrom) })}`}</p>
        <Rating value={s.publisher.rating} count={s.publisher.reviewsCount} className="mt-1" />
      </div>
      <Link href={URL.v2.serviceProvider(s.id)} className="shrink-0 h-8 px-3 inline-flex items-center rounded-lg border border-brand text-brand text-xs font-semibold hover:bg-brand-50">
        {t('services.see')}
      </Link>
    </article>
  );
}
