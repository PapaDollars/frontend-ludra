'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import URL from '@/utilis/url/url_front';

import { formatShortStamp } from '@/utilis/format';
import { adminPermissions } from '@/lib/adminPermissions';
import { kycStatusLabel } from '@/lib/kycRequirements';
import { adminService } from '@/services/admin.service';
import type { AdminPermission, AdminUser } from '@/types';
import { Pill } from '@/components/ui/Pill';
import { Modal } from '@/components/ui/Modal';
import { SelectInput } from '@/components/ui/Form';
import { useToast } from '@/components/ui/Toast';
import { AdminCard, AdminGate, AdminHeader, DecisionDialog, EmptyRow, useAdminGuard } from '@/components/admin/AdminParts';

const ROLES = ['user', 'landlord', 'admin', 'proprietaire'] as const;

/** Utilisateurs : suspension motivée, rôles et permissions admin (séparées par rôle). */
export default function AdminUsersPage() {
  const { t } = useTranslation();
  const roleLabel = (r: string) => t(`admin.role.${r}`);
  const guard = useAdminGuard(['manage_users']);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [rows, setRows] = useState<AdminUser[] | null>(null);
  const [suspending, setSuspending] = useState<AdminUser | null>(null);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [draft, setDraft] = useState<{ role: AdminUser['role']; perms: AdminPermission[] }>({ role: 'user', perms: [] });
  const { show: showToast, node: toastNode } = useToast();

  const load = useCallback(() => {
    adminService.users({ q: q || undefined, role: role || undefined }).then((p) => setRows(p.items)).catch(() => setRows([]));
  }, [q, role]);
  useEffect(() => { if (guard.allowed) { const timer = setTimeout(load, 200); return () => clearTimeout(timer); } }, [guard.allowed, load]);

  const toggleActive = async (u: AdminUser, reason?: string) => {
    await adminService.updateUser(guard.actor, u.id, { isActive: !u.isActive }, reason);
    showToast(u.isActive ? t('admin.users.suspended') : t('admin.users.reactivated'));
    load();
  };

  const saveRole = async () => {
    if (!editing) return;
    try {
      await adminService.updateUser(guard.actor, editing.id, { role: draft.role, adminPermissions: draft.role === 'admin' ? draft.perms : [] });
      showToast(t('admin.users.roleSaved'));
      setEditing(null);
      load();
    } catch (e) { showToast(e instanceof Error ? e.message : t('account.items.editFailed')); }
  };

  return (
    <AdminGate guard={guard}>
      <AdminHeader title={t('shell.admin.users')} subtitle={t('admin.users.subtitle')} />
      <div className="mb-4 flex flex-wrap gap-2">
        <label className="relative flex-1 min-w-[220px] max-w-sm">
          <span className="sr-only">{t('search.box.label')}</span>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('admin.users.searchPlaceholder')} className="w-full h-10 rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-brand" />
        </label>
        <label htmlFor="role-filter" className="sr-only">{t('admin.users.role')}</label>
        <SelectInput id="role-filter" value={role} onChange={(e) => setRole(e.target.value)} className="!w-auto h-10">
          <option value="">{t('admin.users.allRoles')}</option>
          {ROLES.map((k) => <option key={k} value={k}>{roleLabel(k)}</option>)}
        </SelectInput>
      </div>

      <AdminCard>
        {rows === null ? <EmptyRow>{t('shell.bell.loading')}</EmptyRow> : rows.length === 0 ? <EmptyRow>{t('admin.users.none')}</EmptyRow> : (
          <ul className="divide-y divide-slate-100">
            {rows.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="min-w-[220px] flex-1">
                  <p className="text-sm font-medium text-navy">{u.name} {!u.isActive && <Pill tone="danger-soft">{t('admin.users.suspendedPill')}</Pill>}</p>
                  <p className="text-xs text-slate-500">{u.email} · {roleLabel(u.role)} · KYC {kycStatusLabel(u.kycStatus).toLowerCase()} · {t('admin.users.joined', { date: formatShortStamp(u.createdAt) })}</p>
                  {u.role === 'admin' && u.adminPermissions.length > 0 && <p className="text-[11px] text-slate-400">{t('admin.users.permissions')} : {u.adminPermissions.join(', ')}</p>}
                </div>
                {u.role !== 'proprietaire' && (
                  <div className="flex gap-2">
                    {guard.can('add_property') && u.isActive && (
                      <Link href={`${URL.v2.publish}?for=${encodeURIComponent(u.id)}&forName=${encodeURIComponent(u.name)}`} className="h-8 px-3 inline-flex items-center rounded-lg border border-slate-200 text-xs font-semibold text-navy">{t('admin.users.publishFor')}</Link>
                    )}
                    {guard.can('add_admin') && (
                      <button type="button" onClick={() => { setEditing(u); setDraft({ role: u.role, perms: u.adminPermissions }); }} className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-navy">{t('admin.users.role')}</button>
                    )}
                    {u.isActive
                      ? <button type="button" onClick={() => setSuspending(u)} className="h-8 px-3 rounded-lg border border-red-200 text-xs font-semibold text-red-600">{t('admin.users.suspend')}</button>
                      : <button type="button" onClick={() => toggleActive(u)} className="h-8 px-3 rounded-lg border border-trust text-xs font-semibold text-trust">{t('admin.users.reactivate')}</button>}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </AdminCard>

      {suspending && (
        <DecisionDialog open onOpenChange={(o) => { if (!o) setSuspending(null); }} title={t('admin.users.suspendTitle', { name: suspending.name })}
          description={t('admin.users.suspendText')}
          options={[{ value: 'suspend', label: t('admin.users.suspendAccount'), negative: true }]}
          onConfirm={(_, reason) => toggleActive(suspending, reason)} />
      )}

      <Modal open={!!editing} onOpenChange={(o) => { if (!o) setEditing(null); }} title={`${t('admin.users.role')} — ${editing?.name ?? ''}`}
        footer={<button type="button" onClick={saveRole} className="w-full h-11 rounded-lg bg-brand text-white text-sm font-semibold">{t('search.save')}</button>}>
        <div className="flex flex-col gap-3">
          <label htmlFor="edit-role" className="text-xs font-medium text-slate-500">{t('admin.users.role')}</label>
          <SelectInput id="edit-role" value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value as AdminUser['role'] })}>
            <option value="user">{roleLabel('user')}</option>
            <option value="landlord">{roleLabel('landlord')}</option>
            <option value="admin">{roleLabel('admin')}</option>
          </SelectInput>
          {draft.role === 'admin' && (
            <fieldset className="flex flex-col gap-1.5">
              <legend className="mb-1 text-xs font-medium text-slate-500">{t('admin.users.permissions')}</legend>
              {adminPermissions().map((p) => (
                <label key={p.value} className="flex items-start gap-2 text-sm text-navy">
                  <input type="checkbox" className="mt-1" checked={draft.perms.includes(p.value)}
                    onChange={(e) => setDraft({ ...draft, perms: e.target.checked ? [...draft.perms, p.value] : draft.perms.filter((x) => x !== p.value) })} />
                  {p.label}
                </label>
              ))}
            </fieldset>
          )}
        </div>
      </Modal>
      {toastNode}
    </AdminGate>
  );
}
