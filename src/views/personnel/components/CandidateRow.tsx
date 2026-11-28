'use client';

import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { refLabel } from '@/language/i18n';
import Link from 'next/link';
import URL from '@/utilis/url/url_front';
import type { CandidateFeedItem, CandidatePlan } from '@/types';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { Pill } from '@/components/ui/Pill';
import { Rating } from '@/components/ui/Rating';

const PLAN_TONE: Record<CandidatePlan, 'perso' | 'brand' | 'neutral'> = { premium: 'perso', standard: 'brand', gratuit: 'neutral' };

export function CandidatePlanPill({ plan }: { plan: CandidatePlan }) {
  const { t } = useTranslation();
  return <Pill tone={PLAN_TONE[plan]}>{t(`personnel.plan.${plan}`)}</Pill>;
}

/** Ligne candidat (M10) : identité, métier, expérience, ville, note, niveau de visibilité. */
export function CandidateRow({ c, actions }: { c: CandidateFeedItem; actions?: ReactNode }) {
  const { t } = useTranslation();
  const job = refLabel('job', c.job);
  return (
    <article aria-label={`${c.publisher.name}, ${job}`} className="flex items-start gap-3 bg-white md:rounded-2xl border-y md:border border-slate-200 p-4">
      <UserAvatar name={c.publisher.name} src={c.publisher.avatar} size="md" className="!bg-perso-50 !text-perso" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Link href={URL.v2.candidate(c.id)} className="font-semibold text-navy hover:underline">{c.publisher.name}</Link>
          {c.publisher.verified && <Pill tone="trust-soft">{t('messages.view.identityVerified')}</Pill>}
          {c.trained && <Pill tone="trust">{t('common.trained')}</Pill>}
        </div>
        <p className="text-sm text-slate-600">{job}</p>
        <p className="text-xs text-slate-500">
          {t('search.f.years', { count: c.experienceYears })} · {c.city} · {t(`personnel.availabilityShort.${c.availability}`)}
        </p>
        <Rating value={c.publisher.rating} count={c.publisher.reviewsCount} className="mt-1" />
      </div>
      <div className="flex flex-col items-end gap-2 shrink-0">
        <CandidatePlanPill plan={c.plan} />
        {actions ?? (
          <Link href={URL.v2.candidate(c.id)} className="h-8 px-3 inline-flex items-center rounded-lg border border-brand text-brand text-xs font-semibold hover:bg-brand-50">
            {t('personnel.seeProfile')}
          </Link>
        )}
      </div>
    </article>
  );
}
