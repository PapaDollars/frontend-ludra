'use client';

import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { BadgeCheck, Lock, MessageCircle } from 'lucide-react';
import { Logo } from '@/components/shell/Logo';
import { PAYMENTS_ENABLED } from '@/lib/features';

interface AuthLayoutProps {
  children: ReactNode;
}

const PROMISES = [
  { icon: BadgeCheck, key: 'verified' },
  { icon: MessageCircle, key: 'messaging' },
  { icon: Lock, key: 'contact' },
] as const;

/** Cadre V2.1 des écrans d'authentification : panneau d'identité (desktop) + formulaire. */
export default function AuthLayout({ children }: AuthLayoutProps) {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-surface lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="hidden lg:flex flex-col justify-between bg-navy p-10 text-white relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-brand/40" aria-hidden="true" />
        <div className="absolute -bottom-32 -left-20 w-80 h-80 rounded-full bg-brand/20" aria-hidden="true" />
        <div className="relative">
          <Logo variant="light" imageClassName="md:h-8" />
        </div>
        <div className="relative">
          <h2 className="text-3xl font-bold leading-tight">{t('ui.authLayout.title')}<br />{t('ui.authLayout.subtitle')}</h2>
          <ul className="mt-8 flex flex-col gap-4">
            {PROMISES.filter((p) => p.key !== 'contact' || PAYMENTS_ENABLED).map(({ icon: Icon, key }) => (
              <li key={key} className="flex items-start gap-3 text-slate-200">
                <span className="mt-0.5 w-8 h-8 shrink-0 rounded-full bg-white/10 flex items-center justify-center"><Icon className="w-4 h-4 text-brand-200" /></span>
                {t(`ui.authLayout.${key}`)}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-slate-400">© {new Date().getFullYear()} LUDRA · {t('ui.authLayout.footer')}</p>
      </aside>

      <main className="flex min-h-screen flex-col">
        <header className="lg:hidden flex items-center justify-center bg-white border-b border-slate-200 h-14"><Logo /></header>
        <div className="flex flex-1 items-start lg:items-center justify-center px-4 py-8">{children}</div>
      </main>
    </div>
  );
}
