'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { tr, planLabel } from '@/language/i18n';

import URL from '@/utilis/url/url_front';
import { PAYMENTS_ENABLED } from '@/lib/features';
import { formatAmount, formatNumber, formatShortStamp } from '@/utilis/format';
import { adminService } from '@/services/admin.service';
import type { AdminSettings, AdminStats, QueueItem } from '@/types';
import { Pill, type PillTone } from '@/components/ui/Pill';
import { AdminCard, AdminGate, AdminHeader, EmptyRow, useAdminGuard } from '@/components/admin/AdminParts';

const QUEUE_HREF: Record<QueueItem['kind'], string> = {
  kyc: URL.admin.kyc, listing: URL.admin.listings, review: URL.admin.reports, report: URL.admin.reports, payment: URL.admin.payments, proof: URL.admin.proofs,
};

export function queueStatus(q: QueueItem): [string, PillTone] {
  if (q.priority === 'high') return [tr('admin.queue.high'), 'danger'];
  if (q.status === 'valide') return [tr('admin.queue.valide'), 'trust'];
  if (q.status === 'a_revoir') return [tr('admin.queue.a_revoir'), 'caution'];
  return [tr('admin.queue.a_verifier'), 'caution'];
}

function Kpi({ label, value, tone, href }: { label: string; value: string; tone: string; href?: string }) {
  const body = (
    <>
      <p className="truncate text-[11px] sm:text-xs text-slate-500">{label}</p>
      <p className={`mt-1 text-xl sm:text-2xl font-bold ${tone}`}>{value}</p>
    </>
  );
  const cls = 'min-w-0 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 block';
  return href ? <Link href={href} className={`${cls} hover:border-brand`}>{body}</Link> : <div className={cls}>{body}</div>;
}

/** Module 16 — Tableau de bord back-office. */
export default function AdminDashboardPage() {
  const { t } = useTranslation();
  const guard = useAdminGuard();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [queue, setQueue] = useState<QueueItem[] | null>(null);
  const [settings, setSettings] = useState<AdminSettings | null>(null);

  useEffect(() => {
    if (!guard.allowed) return;
    adminService.stats().then(setStats).catch(() => undefined);
    adminService.queue().then(setQueue).catch(() => setQueue([]));
    if (guard.can('manage_settings')) adminService.settings().then(setSettings).catch(() => undefined);
  }, [guard.allowed]); // eslint-disable-line react-hooks/exhaustive-deps

  const planPrice = (code: string) => settings?.plans.find((p) => p.code === code)?.price;

  return (
    <AdminGate guard={guard}>
      <AdminHeader title={t('shell.admin.dashboard')} subtitle={t('admin.dashboard.subtitle')} />
      <div className={`grid gap-2 sm:gap-3 mb-5 ${PAYMENTS_ENABLED ? 'grid-cols-2 lg:grid-cols-4' : 'grid-cols-3'}`}>
        <Kpi label={t('shell.admin.users')} value={stats ? formatNumber(stats.users) : '…'} tone="text-brand" href={guard.can('manage_users') ? URL.admin.users : undefined} />
        <Kpi label={t('shell.admin.kyc')} value={stats ? String(stats.pendingKyc + stats.pendingProofs) : '…'} tone="text-caution" href={guard.can('review_kyc') ? URL.admin.kyc : undefined} />
        {PAYMENTS_ENABLED && <Kpi label={t('admin.dashboard.paymentsToday')} value={stats ? formatAmount(stats.paymentsToday).replace('FCFA', 'F') : '…'} tone="text-trust" href={guard.can('view_payments') ? URL.admin.payments : undefined} />}
        <Kpi label={t('admin.dashboard.reports')} value={stats ? String(stats.openReports) : '…'} tone="text-red-600" href={guard.can('handle_reports') ? URL.admin.reports : undefined} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <AdminCard title={t('admin.dashboard.queue')}>
          {queue === null ? <EmptyRow>{t('shell.bell.loading')}</EmptyRow> : queue.length === 0 ? <EmptyRow>{t('admin.dashboard.queueEmpty')}</EmptyRow> : (
            <ul className="divide-y divide-slate-100">
              {queue.slice(0, 10).map((q) => {
                const [label, tone] = queueStatus(q);
                return (
                  <li key={q.id}>
                    <Link href={QUEUE_HREF[q.kind]} className="flex items-center gap-3 py-2.5 hover:bg-surface -mx-2 px-2 rounded-lg">
                      <span className="w-16 sm:w-24 shrink-0 text-[11px] sm:text-xs font-semibold text-navy">{q.ref}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm text-navy">{q.title}</span>
                        <span className="block truncate text-xs text-slate-500">{q.subtitle} · {formatShortStamp(q.createdAt)}</span>
                      </span>
                      <Pill tone={tone}>{label}</Pill>
                      <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </AdminCard>

        {settings && (
          <AdminCard title={t('admin.dashboard.productSettings')} actions={<Link href={URL.admin.settings} className="text-xs font-semibold text-brand hover:underline">{t('common.edit')}</Link>}>
            <dl className="divide-y divide-slate-100 text-sm">
              {([
                [t('admin.dashboard.contactUnlock'), settings.contactUnlock.price],
                [t('admin.dashboard.plan', { name: planLabel('Vérifié', 'oa_verifie') }), planPrice('oa_verifie')],
                [t('admin.dashboard.plan', { name: 'Pro' }), planPrice('oa_pro')],
                [t('admin.dashboard.plan', { name: 'Premium' }), planPrice('oa_premium')],
                [t('admin.dashboard.candidatePlan', { name: 'Standard' }), planPrice('cand_standard')],
                [t('admin.dashboard.candidatePlan', { name: 'Premium' }), planPrice('cand_premium')],
                [t('admin.dashboard.recruiterPlan', { name: planLabel('Essentiel', 'rec_essentiel') }), planPrice('rec_essentiel')],
              ] as [string, number | undefined][]).map(([k, v]) => (
                <div key={k} className="flex justify-between py-2"><dt className="text-slate-500">{k}</dt><dd className="font-semibold text-navy">{v !== undefined ? formatAmount(v).replace('FCFA', 'F') : '—'}</dd></div>
              ))}
            </dl>
          </AdminCard>
        )}
      </div>
    </AdminGate>
  );
}
