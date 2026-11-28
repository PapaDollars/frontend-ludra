// utilis/format.ts — Formatage selon la langue de l'interface (prix FCFA, dates relatives, initiales)
import { currentLocale, tr } from '@/language/i18n';

export const formatNumber = (n: number) => new Intl.NumberFormat(currentLocale()).format(n);

export const formatAmount = (amount: number) => `${formatNumber(amount)} FCFA`;

const UNIT_KEY: Record<string, string> = { mois: 'common.unit.month', nuit: 'common.unit.night' };

export const formatPrice = (amount: number, unit: string = 'total') =>
  `${formatAmount(amount)}${UNIT_KEY[unit] ? ` / ${tr(UNIT_KEY[unit])}` : ''}`;

/** Date courte (« 12 oct. 2026 » / « 12 Oct 2026 »). */
export const formatDate = (iso: string, options: Intl.DateTimeFormatOptions = {}) =>
  new Date(iso).toLocaleDateString(currentLocale(), options);

/** Date et heure. */
export const formatDateTime = (iso: string, options: Intl.DateTimeFormatOptions = { dateStyle: 'medium', timeStyle: 'short' }) =>
  new Date(iso).toLocaleString(currentLocale(), options);

export function timeAgo(iso: string): string {
  const rtf = new Intl.RelativeTimeFormat(currentLocale(), { numeric: 'auto' });
  const diffSec = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSec);
  if (abs < 60) return tr('common.time.justNow');
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), 'hour');
  if (abs < 604800) return rtf.format(Math.round(diffSec / 86400), 'day');
  return formatDate(iso, { day: 'numeric', month: 'short' });
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export const formatClock = (iso: string) =>
  new Date(iso).toLocaleTimeString(currentLocale(), { hour: '2-digit', minute: '2-digit' });

/** Séparateur de jour d'un fil : "Aujourd'hui", "Hier", "lun. 12 oct.". */
export function formatDayLabel(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  if (sameDay(d, now)) return tr('common.time.today');
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(d, yesterday)) return tr('common.time.yesterday');
  return formatDate(iso, { weekday: 'short', day: 'numeric', month: 'short' });
}

/** Horodatage court d'une liste : heure si aujourd'hui, sinon date. */
export const formatShortStamp = (iso: string) =>
  sameDay(new Date(iso), new Date()) ? formatClock(iso) : formatDate(iso, { day: 'numeric', month: 'short' });

export const isSameDay = (a: string, b: string) => sameDay(new Date(a), new Date(b));
