import { formatAmount } from '@/utilis/format';
import { refLabel, tr } from '@/language/i18n';
import type { SearchFilters, SearchOptions } from '@/types';

const UNIVERSE_KEY = { immobilier: 'shell.nav.realEstate', personnel: 'shell.nav.personnel', services: 'shell.nav.services' } as const;

const labelOf = (list: { value: string; label: string }[] | undefined, v?: string) =>
  v ? list?.find((o) => o.value === v)?.label ?? v : undefined;

/** Nom lisible d'une recherche, ex. "Studio · Yaoundé, Bastos · ≤ 80 000 FCFA". */
export function describeFilters(f: SearchFilters, options: SearchOptions | null): string {
  const what =
    (f.propertyKind && refLabel('propertyKind', f.propertyKind, labelOf(options?.propertyKinds, f.propertyKind))) ||
    (f.job && refLabel('job', f.job, labelOf(options?.jobs, f.job))) ||
    (f.category && refLabel('serviceCategory', f.category, labelOf(options?.serviceCategories, f.category))) ||
    (f.q ? `« ${f.q} »` : tr(UNIVERSE_KEY[f.universe]));

  const where = [f.city, f.district].filter(Boolean).join(', ');

  let budget: string | undefined;
  if (f.budgetMin !== undefined && f.budgetMax !== undefined) budget = `${formatAmount(f.budgetMin)} – ${formatAmount(f.budgetMax)}`;
  else if (f.budgetMax !== undefined) budget = `≤ ${formatAmount(f.budgetMax)}`;
  else if (f.budgetMin !== undefined) budget = `≥ ${formatAmount(f.budgetMin)}`;

  return [what, where, budget].filter(Boolean).join(' · ');
}
