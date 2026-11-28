'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formatAmount, formatDateTime } from '@/utilis/format';
import { adminService } from '@/services/admin.service';
import type { AdminPayment, PaymentStatus } from '@/types';
import { Pill, type PillTone } from '@/components/ui/Pill';
import { SelectInput } from '@/components/ui/Form';
import { useToast } from '@/components/ui/Toast';
import { AdminCard, AdminGate, AdminHeader, EmptyRow, useAdminGuard } from '@/components/admin/AdminParts';

const STATUS_TONE: Record<PaymentStatus, PillTone> = {
  paid: 'trust', pending: 'caution', failed: 'danger-soft', expired: 'neutral-soft', cancelled: 'neutral-soft',
};
const WEBHOOK_TONE: Record<AdminPayment['webhook'], PillTone> = { received: 'trust-soft', missing: 'caution', invalid_signature: 'danger' };
const OPERATOR = { mtn_momo: 'MTN', orange_money: 'Orange' } as const;

/** Paiements : suivi, anomalies de webhook, rapprochement opérateur. */
export default function AdminPaymentsPage() {
  const { t } = useTranslation();
  const guard = useAdminGuard(['view_payments', 'manage_payments']);
  const [status, setStatus] = useState('');
  const [purpose, setPurpose] = useState('');
  const [rows, setRows] = useState<AdminPayment[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const { show: showToast, node: toastNode } = useToast();

  const load = useCallback(() => {
    adminService.payments({ status: status || undefined, purpose: purpose || undefined }).then(setRows).catch(() => setRows([]));
  }, [status, purpose]);
  useEffect(() => { if (guard.allowed) load(); }, [guard.allowed, load]);

  const reconcile = async (p: AdminPayment) => {
    setBusy(p.id);
    try { await adminService.reconcile(guard.actor, p.id); showToast(t('admin.payments.reconciled')); load(); }
    catch (e) { showToast(e instanceof Error ? e.message : t('admin.payments.reconcileFailed')); }
    finally { setBusy(null); }
  };

  const total = rows?.filter((p) => p.status === 'paid').reduce((n, p) => n + p.amount, 0) ?? 0;

  return (
    <AdminGate guard={guard}>
      <AdminHeader title={t('shell.admin.payments')} subtitle={t('admin.payments.subtitle')} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor="pay-status">{t('publish.review.status')}</label>
        <SelectInput id="pay-status" value={status} onChange={(e) => setStatus(e.target.value)} className="!w-auto h-9">
          <option value="">{t('admin.payments.allStatuses')}</option>
          {(Object.keys(STATUS_TONE) as PaymentStatus[]).map((k) => <option key={k} value={k}>{t(`common.paymentStatus.${k}`)}</option>)}
        </SelectInput>
        <label className="sr-only" htmlFor="pay-purpose">{t('account.receipt.object')}</label>
        <SelectInput id="pay-purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)} className="!w-auto h-9">
          <option value="">{t('admin.payments.allPurposes')}</option>
          <option value="unlock_contact">{t('admin.dashboard.contactUnlock')}</option>
          <option value="subscription">{t('admin.payments.subscriptions')}</option>
        </SelectInput>
        <p className="ml-auto text-sm text-slate-500">{t('admin.payments.total')} <strong className="text-navy">{formatAmount(total)}</strong></p>
      </div>

      <AdminCard>
        {rows === null ? <EmptyRow>{t('shell.bell.loading')}</EmptyRow> : rows.length === 0 ? <EmptyRow>{t('admin.payments.none')}</EmptyRow> : (
          <ul className="divide-y divide-slate-100">
            {rows.map((p) => {
              const sl = t(`common.paymentStatus.${p.status}`);
              const st = STATUS_TONE[p.status];
              const wl = t(`admin.payments.webhook.${p.webhook}`);
              const wt = WEBHOOK_TONE[p.webhook];
              return (
                <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-sm">
                  <div className="min-w-[220px] flex-1">
                    <p className="font-medium text-navy truncate">{p.label}</p>
                    <p className="text-xs text-slate-500">{p.userName} · {OPERATOR[p.operator]} · {formatDateTime(p.createdAt, { dateStyle: 'short', timeStyle: 'short' })} · {t('admin.payments.ref', { ref: p.operatorReference ?? p.id })}</p>
                    {p.failureReason && <p className="text-xs text-red-600">{p.failureReason}</p>}
                  </div>
                  <span className="font-semibold text-navy w-24 text-right">{formatAmount(p.amount)}</span>
                  <Pill tone={st}>{sl}</Pill>
                  <Pill tone={wt}>{wl}</Pill>
                  {p.status === 'pending' && guard.can('manage_payments') && (
                    <button type="button" disabled={busy === p.id} onClick={() => reconcile(p)} className="h-8 px-3 rounded-lg bg-brand text-white text-xs font-semibold disabled:opacity-60">
                      {busy === p.id ? '…' : t('admin.payments.reconcile')}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </AdminCard>
      {toastNode}
    </AdminGate>
  );
}
