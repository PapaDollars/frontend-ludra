// lib/adminPermissions.ts — Permissions back-office (M16). Le serveur reste seul juge (RBAC §6.1).
import type { AdminPermission } from '@/types';
import { tr } from '@/language/i18n';

export const ADMIN_PERMISSION_CODES: AdminPermission[] = [
  'manage_users', 'add_admin', 'manage_properties', 'add_property', 'review_kyc', 'moderate_reviews',
  'handle_reports', 'view_payments', 'manage_payments', 'manage_settings', 'view_audit',
];

/** Permissions avec leur libellé dans la langue courante (à appeler au rendu). */
export const adminPermissions = () => ADMIN_PERMISSION_CODES.map((value) => ({ value, label: tr(`admin.perm.${value}`) }));

interface AdminLike {
  role?: string;
  adminPermissions?: string[];
}

export const isAdminRole = (u?: AdminLike | null) => u?.role === 'admin' || u?.role === 'proprietaire';

/** `proprietaire` (compte principal) a toutes les permissions. */
export function hasPermission(u: AdminLike | null | undefined, perm: AdminPermission): boolean {
  if (!u) return false;
  if (u.role === 'proprietaire') return true;
  return u.role === 'admin' && (u.adminPermissions ?? []).includes(perm);
}
