'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, Loader2, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import URL from '@/utilis/url/url_front';
import { formatAmount, formatDate, formatDateTime } from '@/utilis/format';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { accountService } from '@/services/account.service';
import { subscriptionService } from '@/services/subscription.service';
import type { ContactUnlock, PaymentRecord, PaymentStatus, Subscription } from '@/types';
import { ShellColumns } from '@/components/shell/ShellColumns';
import { Pill, type PillTone } from '@/components/ui/Pill';
import { planLabel } from '@/language/i18n';

const STATUS_TONE: Record<PaymentStatus, PillTone> = {
  paid: 'trust', pending: 'caution-soft', failed: 'danger-soft', expired: 'neutral-soft', cancelled: 'neutral-soft',
};
const OPERATOR = { mtn_momo: 'MTN MoMo', orange_money: 'Orange Money' } as const;

/** Paiements (M15) : historique, reçus, déblocages contact, abonnements en cours. */
export default function PaymentsPage() {
  const { t } = useTranslation();
  const { ready } = useRequireAuth();
  const [payments, setPayments] = useState<PaymentRecord[] | null>(null);
  const [unlocks, setUnlocks] = useState<ContactUnlock[]>([]);
  const [subs, setSubs] = useState<Subscription[]>([]);

  useEffect(() => {
    if (!ready) return;
    accountService.payments().then(setPayments).catch(() => setPayments([]));
    accountService.unlocks().then(setUnlocks).catch(() => undefined);
    subscriptionService.mine().then(setSubs).catch(() => undefined);
  }, [ready]);

  const total = payments?.filter((p) => p.status === 'paid').reduce((n, p) => n + p.amount, 0) ?? 0;

  return (
    <ShellColumns>
      <div className="flex flex-col gap-4 pt-3 md:pt-0">
        <header className="mx-4 md:mx-0">
          <h1 className="text-xl font-bold text-navy">{t('shell.nav.payments')}</h1>
          <p className="text-sm text-slate-500">{t('account.pay.total')} <strong className="text-navy">{formatAmount(total)}</strong></p>
        </header>

        <section aria-labelledby="subs-title" className="mx-4 md:mx-0 rounded-2xl border border-slate-200 bg-white p-4">
          <h2 id="subs-title" className="font-semibold text-navy mb-2">{t('account.pay.subscriptions')}</h2>
          {subs.length === 0 ? <p className="text-sm text-slate-500">{t('account.pay.noSubscription')}</p> : (
            <ul className="divide-y divide-slate-100">
              {subs.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <span className="text-navy font-medium">{planLabel(s.planName, s.planCode)} <span className="text-xs font-normal text-slate-500">· {t(`common.audience.${s.audience}`)}</span></span>
                  <span className="text-xs text-slate-500">{t('account.until', { date: formatDate(s.expiresAt) })}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="unlocks-title" className="mx-4 md:mx-0 rounded-2xl border border-slate-200 bg-white p-4">
          <h2 id="unlocks-title" className="font-semibold text-navy mb-2">{t('account.pay.unlocks')}</h2>
          {unlocks.length === 0 ? <p className="text-sm text-slate-500">{t('account.pay.noUnlock')}</p> : (
            <ul className="divide-y divide-slate-100">
              {unlocks.map((u) => (
                <li key={u.listingId} className="flex items-center gap-3 py-2 text-sm">
                  <Phone className="w-4 h-4 text-trust shrink-0" />
                  <Link href={URL.v2.listing(u.listingId)} className="flex-1 min-w-0 truncate text-navy hover:underline">{u.title}</Link>
                  <span className="text-xs text-slate-500 shrink-0">{u.publisherName} · {formatDate(u.unlockedAt)}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-[11px] text-slate-400">{t('account.pay.unlockHint')}</p>
        </section>

        <section aria-labelledby="history-title" className="mx-4 md:mx-0 rounded-2xl border border-slate-200 bg-white p-4">
          <h2 id="history-title" className="font-semibold text-navy mb-2">{t('account.pay.history')}</h2>
          {payments === null ? <Loader2 className="mx-auto w-5 h-5 animate-spin text-brand" /> : payments.length === 0 ? (
            <p className="text-sm text-slate-500">{t('account.pay.none')}</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {payments.map((p) => {
                const label = t(`common.paymentStatus.${p.status}`);
                const tone = STATUS_TONE[p.status];
                return (
                  <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-sm">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-navy truncate">{p.label}</p>
                      <p className="text-xs text-slate-500">{formatDateTime(p.paidAt ?? p.createdAt)} · {OPERATOR[p.operator]}</p>
                    </div>
                    <span className="font-semibold text-navy">{formatAmount(p.amount)}</span>
                    <Pill tone={tone}>{label}</Pill>
                    {p.receiptNumber && (
                      <Link href={URL.v2.receipt(p.id)} className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"><FileText className="w-3.5 h-3.5" /> {t('account.pay.receipt')}</Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </ShellColumns>
  );
}
