'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { BadgeCheck, Briefcase, Building2, Lock, MessageCircle, Scale, ShieldCheck, Wrench } from 'lucide-react';

import URL from '@/utilis/url/url_front';
import { PAYMENTS_ENABLED } from '@/lib/features';
import { ShellColumns } from '@/components/shell/ShellColumns';

const UNIVERSES = [
  { icon: Building2, tone: 'bg-brand-50 text-brand', key: 'realEstate', href: URL.v2.immobilier },
  { icon: Briefcase, tone: 'bg-perso-50 text-perso', key: 'staff', href: URL.v2.personnel },
  { icon: Wrench, tone: 'bg-service-50 text-service', key: 'services', href: URL.v2.services },
] as const;

const TRUST = [
  { icon: BadgeCheck, key: 'verified' },
  { icon: MessageCircle, key: 'messaging' },
  ...(PAYMENTS_ENABLED ? [{ icon: Lock, key: 'contact' }] : []),
  { icon: Scale, key: 'ranking' },
];

const ROLES = ['visitors', 'clients', 'owners', 'candidates', 'recruiters', 'providers'] as const;

/** À propos — page secondaire (hors feed), même identité LUDRA. */
export default function AboutPage() {
  const { t } = useTranslation();
  return (
    <ShellColumns>
      <article className="flex flex-col gap-4 pt-3 md:pt-0">
        <header className="mx-4 md:mx-0 rounded-2xl bg-navy p-6 md:p-8 text-white">
          <p className="text-xs font-semibold tracking-widest text-brand-200">{t('static.about.kicker')}</p>
          <h1 className="mt-1 text-2xl md:text-3xl font-bold">{t('static.about.title')}</h1>
          <p className="mt-2 max-w-2xl text-sm md:text-base text-slate-200">{t('static.about.intro')}</p>
        </header>

        <section aria-labelledby="universes" className="mx-4 md:mx-0">
          <h2 id="universes" className="mb-3 text-lg font-bold text-navy">{t('static.about.universesTitle')}</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {UNIVERSES.map(({ icon: Icon, tone, key, href }) => (
              <Link key={key} href={href} className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-brand">
                <span className={`mb-3 inline-flex w-10 h-10 items-center justify-center rounded-full ${tone}`}><Icon className="w-5 h-5" /></span>
                <h3 className="font-semibold text-navy">{t(`static.about.universes.${key}.title`)}</h3>
                <p className="mt-1 text-sm text-slate-600">{t(`static.about.universes.${key}.text`)}</p>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="trust" className="mx-4 md:mx-0 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 id="trust" className="mb-4 flex items-center gap-2 text-lg font-bold text-navy"><ShieldCheck className="w-5 h-5 text-trust" /> {t('static.about.trustTitle')}</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {TRUST.map(({ icon: Icon, key }) => (
              <li key={key} className="flex gap-3">
                <Icon className="w-5 h-5 shrink-0 text-brand" />
                <div><p className="font-semibold text-navy text-sm">{t(`static.about.trust.${key}.title`)}</p><p className="text-sm text-slate-600">{t(`static.about.trust.${key}.text`)}</p></div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="roles" className="mx-4 md:mx-0 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 id="roles" className="mb-3 text-lg font-bold text-navy">{t('static.about.rolesTitle')}</h2>
          <dl className="grid gap-3 sm:grid-cols-2">
            {ROLES.map((role) => (
              <div key={role} className="rounded-xl bg-surface p-3">
                <dt className="font-semibold text-navy text-sm">{t(`static.about.roles.${role}.title`)}</dt>
                <dd className="text-sm text-slate-600">{t(`static.about.roles.${role}.text`)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <p className="mx-4 md:mx-0 rounded-xl border border-amber-200 bg-caution-50 px-4 py-3 text-sm text-amber-900">
          <strong>{t('static.about.reminderTitle')}</strong> {t('static.about.reminder')}
        </p>

        <div className="mx-4 md:mx-0 flex flex-wrap gap-2">
          <Link href={URL.v2.feed} className="h-10 px-5 inline-flex items-center rounded-lg bg-brand text-white text-sm font-semibold">{t('static.about.discover')}</Link>
          <Link href={URL.v2.help} className="h-10 px-5 inline-flex items-center rounded-lg border border-slate-200 bg-white text-sm font-semibold text-navy">{t('shell.footer.help')}</Link>
        </div>
      </article>
    </ShellColumns>
  );
}
