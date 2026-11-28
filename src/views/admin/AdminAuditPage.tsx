'use client';

import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/language/i18n';
import { formatDateTime } from '@/utilis/format';

import { adminService } from '@/services/admin.service';
import type { AuditEntry } from '@/types';
import { SelectInput } from '@/components/ui/Form';
import { AdminCard, AdminGate, AdminHeader, EmptyRow, useAdminGuard } from '@/components/admin/AdminParts';

const DOMAINS = ['', 'kyc', 'document', 'listing', 'review', 'report', 'payment', 'proof', 'settings', 'user'] as const;

/** Libellé d'une action d'audit (admin.audit.action.<domaine>_<action>), sinon le code brut. */
const actionLabel = (action: string) => {
  const key = `admin.audit.action.${action.replace('.', '_')}`;
  return i18n.exists(key) ? i18n.t(key) : action;
};

/** Journal d'audit : toute décision admin (qui, quoi, quand, motif, changements). Lecture seule. */
export default function AdminAuditPage() {
  const { t } = useTranslation();
  const guard = useAdminGuard(['view_audit']);
  const [q, setQ] = useState('');
  const [action, setAction] = useState('');
  const [rows, setRows] = useState<AuditEntry[] | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);

  const load = useCallback(async (from: string | null) => {
    const page = await adminService.audit({ q: q || undefined, action: action || undefined, cursor: from });
    setRows((prev) => (from ? [...(prev ?? []), ...page.items] : page.items));
    setCursor(page.nextCursor);
  }, [q, action]);
  useEffect(() => { if (guard.allowed) { const timer = setTimeout(() => load(null), 200); return () => clearTimeout(timer); } }, [guard.allowed, load]);

  return (
    <AdminGate guard={guard}>
      <AdminHeader title={t('admin.audit.title')} subtitle={t('admin.audit.subtitle')} />
      <div className="mb-4 flex flex-wrap gap-2">
        <label className="relative flex-1 min-w-[220px] max-w-sm">
          <span className="sr-only">{t('search.box.label')}</span>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('admin.audit.searchPlaceholder')} className="w-full h-10 rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-brand" />
        </label>
        <label htmlFor="audit-action" className="sr-only">{t('admin.audit.actionType')}</label>
        <SelectInput id="audit-action" value={action} onChange={(e) => setAction(e.target.value)} className="!w-auto h-10">
          {DOMAINS.map((v) => <option key={v} value={v}>{t(`admin.audit.domain.${v || 'all'}`)}</option>)}
        </SelectInput>
      </div>
      <AdminCard>
        {rows === null ? <EmptyRow>{t('shell.bell.loading')}</EmptyRow> : rows.length === 0 ? <EmptyRow>{t('admin.audit.none')}</EmptyRow> : (
          <ol className="divide-y divide-slate-100">
            {rows.map((a) => (
              <li key={a.id} className="py-3 text-sm">
                {/* Mobile : date au-dessus ; ≥ sm : colonne de date à gauche */}
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
                  <time dateTime={a.at} className="sm:w-36 shrink-0 text-xs text-slate-400">{formatDateTime(a.at, { dateStyle: 'short', timeStyle: 'medium' })}</time>
                  <p className="min-w-0 break-words">
                    <span className="font-semibold text-navy">{actionLabel(a.action)}</span>
                    <span className="text-slate-600"> — {a.targetLabel}</span>
                  </p>
                </div>
                <p className="text-xs text-slate-500 sm:ml-[9.5rem]">
                  {t('admin.audit.by', { name: a.actor.name, role: a.actor.role === 'proprietaire' ? t('admin.role.proprietaire').toLowerCase() : 'admin' })}{a.reason && <> · {t('admin.audit.reason', { reason: a.reason })}</>}
                </p>
                {a.changes && (
                  <ul className="mt-1 sm:ml-[9.5rem] flex flex-col gap-0.5 text-xs text-slate-500">
                    {a.changes.map((c, i) => <li key={i}>{c.field} : <span className="line-through">{c.from}</span> → <strong className="text-navy">{c.to}</strong></li>)}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        )}
        {cursor && <button type="button" onClick={() => load(cursor)} className="mt-3 h-9 px-4 rounded-lg border border-slate-200 text-sm font-semibold text-navy">{t('admin.audit.more')}</button>}
      </AdminCard>
    </AdminGate>
  );
}
