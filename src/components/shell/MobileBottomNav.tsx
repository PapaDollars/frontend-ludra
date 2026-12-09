'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utilis/utils';
import { BOTTOM_ITEMS, isActive } from './navigation';
import { useSharedCounters } from '@/hooks/useCounters';
import URL from '@/utilis/url/url_front';

/** Navigation basse persistante (mobile ≤ 767 px). */
export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useTranslation();
  const { unreadMessages } = useSharedCounters();

  return (
    <nav
      aria-label={t('shell.nav.mobile')}
      className="print:hidden md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-5">
        {BOTTOM_ITEMS.map((item) => {
          const active = isActive(item, pathname);
          const Icon = item.icon;
          const badge = item.href === URL.v2.messages ? unreadMessages : 0;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 h-16 text-[11px]',
                  active ? 'text-brand font-semibold' : 'text-slate-500',
                )}
              >
                <span className="relative">
                  <Icon className="w-5 h-5" />
                  {badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold leading-none flex items-center justify-center ring-2 ring-white">
                      {badge > 9 ? '9+' : badge}
                    </span>
                  )}
                </span>
                {t(item.labelKey)}
                {badge > 0 && <span className="sr-only">{t('shell.top.messagesAria', { count: badge })}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
