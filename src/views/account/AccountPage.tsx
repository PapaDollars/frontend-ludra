'use client';

import { ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BadgeCheck, Briefcase, ChevronRight, CreditCard, FileText, Heart, ListChecks, Loader2, LogOut, MessageCircle, Settings, Sparkles, Star,
} from 'lucide-react';

import { cn } from '@/utilis/utils';
import URL from '@/utilis/url/url_front';
import { PAYMENTS_ENABLED } from '@/lib/features';
import { formatAmount, formatDate } from '@/utilis/format';
import { kycStatusLabel } from '@/lib/kycRequirements';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useLogout } from '@/hooks/useLogout';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';
import { LanguageSwitcher } from '@/components/shell/LanguageSwitcher';
import { accountService } from '@/services/account.service';
import type { AccountOverview } from '@/types';
import { ShellColumns } from '@/components/shell/ShellColumns';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { Pill } from '@/components/ui/Pill';
import { planLabel } from '@/language/i18n';

function Tile({ href, label, value, hint, tone }: { href: string; label: string; value: string; hint: string; tone: string }) {
  return (
    <Link href={href} className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-brand hover:shadow-sm">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={cn('mt-1 text-2xl font-bold', tone)}>{value}</p>
      <p className="text-[11px] text-slate-400">{hint}</p>
    </Link>
  );
}

function Row({ href, icon: Icon, label, value, onClick, danger }: {
  href?: string; icon: typeof Heart; label: string; value?: ReactNode; onClick?: () => void; danger?: boolean;
}) {
  const content = (
    <>
      <Icon className={cn('w-5 h-5', danger ? 'text-red-500' : 'text-slate-400')} />
      <span className={cn('flex-1 text-sm font-medium', danger ? 'text-red-600' : 'text-navy')}>{label}</span>
      {value && <span className="text-xs text-slate-500">{value}</span>}
      {!danger && <ChevronRight className="w-4 h-4 text-slate-300" />}
    </>
  );
  const cls = 'flex items-center gap-3 px-4 py-3 hover:bg-surface w-full text-left';
  return (
    <li>{href ? <Link href={href} className={cls}>{content}</Link> : <button type="button" onClick={onClick} className={cls}>{content}</button>}</li>
  );
}

/** Module 15 — Mon compte : centralise les éléments personnels (mobile : toutes les rubriques ici). */
export default function AccountPage() {
  const { ready, user } = useRequireAuth();
  const logout = useLogout();
  const { t } = useTranslation();
  const [o, setO] = useState<AccountOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    accountService.overview({ name: user?.name ?? undefined, email: user?.email ?? undefined, phone: user?.phone, city: user?.city })
      .then(setO).catch((e) => setError(e instanceof Error ? e.message : t('account.unavailable')));
  }, [ready, user?.name, user?.email, user?.phone, user?.city]);

  if (!ready || !o) {
    return <ShellColumns><div className="flex h-[50vh] items-center justify-center">{error ? <p className="text-sm text-red-600">{error}</p> : <Loader2 className="w-6 h-6 animate-spin text-brand" />}</div></ShellColumns>;
  }

  const sub = (aud: string) => o.subscriptions.find((s) => s.audience === aud);

  return (
    <ShellColumns>
      <div className="flex flex-col gap-4 pt-3 md:pt-0">
        <section className="mx-4 md:mx-0 flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">
          <UserAvatar name={o.user.name} src={o.user.avatar} size="lg" />
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-navy truncate">{o.user.name}</h1>
            {o.user.status === 'deletion_requested'
              ? <Pill tone="danger-soft">{t('account.deletionRequested')}</Pill>
              : <Pill tone="trust">{t('account.active')}</Pill>}
            <p className="mt-1 text-xs text-slate-500">{PAYMENTS_ENABLED ? t('account.introPaid') : t('account.intro')}</p>
          </div>
          <Link href={URL.v2.settings} className="h-9 px-4 inline-flex items-center justify-center rounded-lg border border-brand text-brand text-sm font-semibold hover:bg-brand-50">
            {t('account.editProfile')}
          </Link>
        </section>

        <div className={cn('mx-4 md:mx-0 grid grid-cols-2 gap-3', !PAYMENTS_ENABLED && 'sm:grid-cols-3 [&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1')}>
          <Tile href={URL.v2.myItems} label={t('account.myItems')} value={String(o.items.total)} hint={`${t('account.activeCount', { count: o.items.active })} · ${t('account.archivedCount', { count: o.items.archived })}`} tone="text-brand" />
          <Tile href={URL.v2.favorites} label={t('shell.nav.favorites')} value={String(o.favorites)} hint={t('account.favoritesHint')} tone="text-perso" />
          <Tile href={URL.v2.messages} label={t('shell.nav.messages')} value={String(o.messages.total)} hint={t('messages.list.unread', { count: o.messages.unread })} tone="text-trust" />
          {PAYMENTS_ENABLED && <Tile href={URL.v2.payments} label={t('shell.nav.payments')} value={formatAmount(o.payments.totalSpent).replace('FCFA', 'F')} hint={t('account.paymentsHint')} tone="text-caution" />}
        </div>

        <ul className="mx-4 md:mx-0 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <Row href={URL.v2.certification} icon={BadgeCheck} label={t('account.verification')} value={kycStatusLabel(o.kycStatus)} />
          {PAYMENTS_ENABLED && (
            <>
              <Row href={URL.v2.subscriptions} icon={Sparkles} label={t('account.ownerPlan')} value={sub('owner_agent') ? planLabel(sub('owner_agent')!.planName, sub('owner_agent')!.planCode) : t('account.none')} />
              <Row href={URL.v2.candidatePlans} icon={Briefcase} label={t('account.candidatePlan')} value={sub('candidate') ? `${planLabel(sub('candidate')!.planName, sub('candidate')!.planCode)} · ${t('account.until', { date: formatDate(sub('candidate')!.expiresAt) })}` : t('account.free')} />
              <Row href={URL.v2.recruiterPlans} icon={ListChecks} label={t('account.recruiterPlan')} value={sub('recruiter') ? planLabel(sub('recruiter')!.planName, sub('recruiter')!.planCode) : t('account.none')} />
            </>
          )}
          <Row href={URL.v2.myReviews} icon={Star} label={t('account.myReviews')} value={o.pendingReviews ? t('account.reviewsToGive', { count: o.pendingReviews }) : undefined} />
          <Row href={URL.v2.messages} icon={MessageCircle} label={t('shell.nav.messages')} value={o.messages.unread ? t('messages.list.unread', { count: o.messages.unread }) : undefined} />
          {PAYMENTS_ENABLED && <Row href={URL.v2.payments} icon={CreditCard} label={t('account.paymentsReceipts')} />}
          <Row href={URL.v2.favorites} icon={Heart} label={t('shell.nav.favorites')} />
          <Row href={URL.v2.settings} icon={Settings} label={t('account.settings')} value={t('account.settingsHint')} />
          <Row href={URL.v2.help} icon={FileText} label={t('shell.footer.help')} />
          <li className="flex items-center gap-3 px-4 py-3">
            <Globe className="w-5 h-5 text-slate-400" />
            <span className="flex-1 text-sm font-medium text-navy">{t('shell.lang.label')}</span>
            <LanguageSwitcher />
          </li>
          <Row icon={LogOut} label={t('shell.menu.logout')} onClick={logout} danger />
        </ul>
      </div>
    </ShellColumns>
  );
}
