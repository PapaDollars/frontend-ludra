'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Info, Loader2, Sparkles, UserPlus } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';
import { formatDate } from '@/utilis/format';

import URL from '@/utilis/url/url_front';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { candidateService } from '@/services/candidate.service';
import type { CandidateFeedItem, Plan } from '@/types';
import { ShellColumns } from '@/components/shell/ShellColumns';
import { PlanCard } from '@/components/plans/PlanCard';
import { usePlans } from '@/components/plans/usePlans';
import { useToast } from '@/components/ui/Toast';
import { planLabel } from '@/language/i18n';

/** Module 12 — Abonnements candidats : profil gratuit, puis Standard 500 F et Premium 1 000 F. */
export default function CandidatePlansPage() {
  const { t } = useTranslation();
  const { ready, user } = useRequireAuth();
  const [profile, setProfile] = useState<CandidateFeedItem | null | undefined>(undefined);
  const { show: showToast, node: toastNode } = useToast();

  const loadProfile = () => candidateService.myProfile().then(setProfile).catch(() => setProfile(null));
  useEffect(() => { if (ready) loadProfile(); }, [ready]);

  const { plans, current, error, choose, checkout } = usePlans('candidate', {
    enabled: ready,
    defaultPhone: user?.phone,
    onActivated: loadProfile,
    paidExtra: () => <p className="mt-1">{t('plans.candidate.paidExtra')}</p>,
  });

  const onChoose = (plan: Plan) => {
    if (plan.price === 0) {
      showToast(current ? t('plans.candidate.keepCurrent') : t('plans.candidate.alreadyFree'));
      return;
    }
    if (!profile) {
      showToast(t('plans.candidate.createFirst'));
      return;
    }
    choose(plan);
  };

  if (!ready || (!plans && !error) || profile === undefined) {
    return <ShellColumns><div className="flex h-[50vh] items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-brand" /></div></ShellColumns>;
  }

  const isCurrent = (p: Plan) => (current ? current.planCode === p.code : p.price === 0);

  return (
    <ShellColumns>
      <div className="flex flex-col gap-4 pt-3 md:pt-0">
        <header className="mx-4 md:mx-0 text-center md:py-2">
          <h1 className="text-xl font-bold text-navy">{t('plans.candidate.title')}</h1>
          <p className="text-sm text-slate-500">{t('plans.candidate.intro')}</p>
        </header>

        {error && <p role="alert" className="mx-4 md:mx-0 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

        {!profile && (
          <p className="mx-4 md:mx-0 flex flex-wrap items-center gap-2 rounded-xl bg-perso-50 px-4 py-3 text-sm text-perso">
            <UserPlus className="w-4 h-4 shrink-0" />
            <span className="flex-1">{t('plans.candidate.noProfile')}</span>
            <Link href={URL.v2.publish} className="font-semibold underline">{t('plans.candidate.createFree')}</Link>
          </p>
        )}

        {current && (
          <p className="mx-4 md:mx-0 flex items-center gap-2 rounded-xl border border-perso/30 bg-perso-50 px-4 py-3 text-sm text-perso">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span><Trans i18nKey="plans.activeUntil" values={{ plan: planLabel(current.planName, current.planCode), date: formatDate(current.expiresAt) }} components={{ b: <strong /> }} /></span>
          </p>
        )}

        <div className="mx-4 md:mx-0 grid grid-cols-1 md:grid-cols-3 gap-4">
          {plans?.map((p) => <PlanCard key={p.code} plan={p} current={isCurrent(p)} onChoose={onChoose} />)}
        </div>

        <ul className="mx-4 md:mx-0 flex flex-col gap-1 rounded-xl bg-white border border-slate-200 px-4 py-3 text-xs text-slate-500">
          <li className="flex gap-2"><Info className="w-4 h-4 shrink-0 text-brand" /><span><strong className="text-navy">{t('plans.candidate.noGuarantee')}</strong> {t('plans.candidate.noGuaranteeText')}</span></li>
          <li className="pl-6">{t('plans.candidate.ranking')}</li>
          <li className="pl-6">{t('plans.candidate.visible')}</li>
        </ul>
      </div>
      {checkout}
      {toastNode}
    </ShellColumns>
  );
}
