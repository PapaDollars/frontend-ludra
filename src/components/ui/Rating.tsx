'use client';

import { Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utilis/utils';

interface RatingProps {
  value?: number;
  count?: number;
  size?: 'sm' | 'md';
  className?: string;
}

/** Note moyenne sur 5 + volume d'avis (M09 : "moyenne + volume affichés"). */
export function Rating({ value, count, size = 'sm', className }: RatingProps) {
  const { t, i18n } = useTranslation();
  if (value === undefined || !count) {
    return <span className={cn('text-xs text-slate-400', className)}>{t('ui.rating.none')}</span>;
  }
  const icon = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const rounded = Math.round(value);
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)} aria-label={t('ui.rating.aria', { value: value.toFixed(1), count })}>
      <span className="flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} className={cn(icon, i <= rounded ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200')} />
        ))}
      </span>
      <span className="text-xs text-slate-500" aria-hidden="true">{i18n.language?.startsWith('en') ? value.toFixed(1) : value.toFixed(1).replace('.', ',')} · {t('ui.rating.count', { count })}</span>
    </span>
  );
}
