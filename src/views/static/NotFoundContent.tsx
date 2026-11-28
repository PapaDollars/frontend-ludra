'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { SearchX } from 'lucide-react';
import URL from '@/utilis/url/url_front';

/** Contenu de la page 404 (traduit côté client ; la page reste un composant serveur pour ses métadonnées). */
export default function NotFoundContent() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <SearchX className="mx-auto mb-4 w-12 h-12 text-brand-200" />
      <h1 className="text-xl font-bold text-navy mb-2">{t('static.notFound.title')}</h1>
      <p className="text-sm text-slate-500 mb-6">{t('static.notFound.text')}</p>
      <div className="flex justify-center gap-2">
        <Link href={URL.v2.feed} className="h-10 px-5 inline-flex items-center rounded-lg bg-brand text-white text-sm font-semibold">{t('publish.done.backToFeed')}</Link>
        <Link href={URL.v2.search} className="h-10 px-5 inline-flex items-center rounded-lg border border-slate-200 bg-white text-sm font-semibold text-navy">{t('search.box.label')}</Link>
      </div>
    </div>
  );
}
