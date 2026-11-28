import { ReactNode } from 'react';
import { cn } from '@/utilis/utils';

interface ChoiceCardProps {
  selected: boolean;
  onSelect: () => void;
  title: string;
  description?: string;
  badge?: ReactNode;
  /** Pastille colorée (initiales de l'univers). */
  icon?: ReactNode;
  name: string;
  value: string;
  /** Choix indisponible (affiché grisé, non sélectionnable). */
  disabled?: boolean;
}

/** Carte de choix unique (radio accessible). */
export function ChoiceCard({ selected, onSelect, title, description, badge, icon, name, value, disabled }: ChoiceCardProps) {
  return (
    <label
      className={cn(
        'relative flex flex-col gap-2 rounded-xl border p-4 transition',
        disabled ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
          : selected ? 'cursor-pointer border-brand bg-brand-50/50 ring-2 ring-brand-100' : 'cursor-pointer border-slate-200 bg-white hover:border-slate-300',
      )}
    >
      <input type="radio" name={name} value={value} checked={selected} onChange={onSelect} disabled={disabled} className="sr-only" />
      <span className="flex items-center gap-2">
        {icon}
        <span className="text-sm font-semibold text-navy">{title}</span>
      </span>
      {description && <span className="text-xs text-slate-500">{description}</span>}
      {selected && badge}
    </label>
  );
}

export const UniverseDot = ({ code, className }: { code: string; className: string }) => (
  <span className={cn('w-7 h-7 rounded-full text-[10px] font-bold text-white flex items-center justify-center', className)} aria-hidden="true">{code}</span>
);
