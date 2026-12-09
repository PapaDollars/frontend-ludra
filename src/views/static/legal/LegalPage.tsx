'use client';

import { Fragment, type ReactNode } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { FileText } from 'lucide-react';

import { ShellColumns } from '@/components/shell/ShellColumns';
import { LEGAL, type LegalKey } from '@/config/legal';
import URL from '@/utilis/url/url_front';
import { formatDate } from '@/utilis/format';
import { legalFr } from './fr';
import { legalEn } from './en';
import type { LegalBlock, LegalDocKey } from './types';

const HREF: Record<LegalDocKey, string> = {
  privacy: URL.v2.privacy,
  terms: URL.v2.terms,
  notice: URL.v2.legalNotice,
};

/** Remplace {{clé}} par la valeur de config/legal.ts ; valeur manquante → repère « à compléter » bien visible. */
function fill(text: string, missing: string): ReactNode[] {
  return text.split(/(\{\{\w+\}\})/g).map((part, i) => {
    const m = part.match(/^\{\{(\w+)\}\}$/);
    if (!m) return <Fragment key={i}>{part}</Fragment>;
    const value = (LEGAL as Record<string, string>)[m[1] as LegalKey];
    if (value) return <Fragment key={i}>{value}</Fragment>;
    return <mark key={i} className="rounded bg-amber-100 px-1 text-amber-900">{missing}</mark>;
  });
}

function Block({ block, missing }: { block: LegalBlock; missing: string }) {
  if (typeof block === 'string') return <p>{fill(block, missing)}</p>;
  return (
    <ul className="list-disc space-y-1.5 pl-5 marker:text-slate-400">
      {block.list.map((item, i) => <li key={i}>{fill(item, missing)}</li>)}
    </ul>
  );
}

/** Page juridique (confidentialité, conditions, mentions légales), en français ou en anglais selon l'interface. */
export default function LegalPage({ doc }: { doc: LegalDocKey }) {
  const { i18n } = useTranslation();
  const texts = i18n.language?.startsWith('en') ? legalEn : legalFr;
  const { title, intro, sections } = texts.docs[doc];
  const { ui } = texts;
  const others = (Object.keys(HREF) as LegalDocKey[]).filter((k) => k !== doc);

  return (
    <ShellColumns>
      <article className="flex flex-col gap-4 pt-3 md:pt-0 pb-8">
        <header className="mx-4 md:mx-0 rounded-2xl border border-slate-200 bg-white p-5 md:p-8">
          <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand"><FileText className="h-5 w-5" /></span>
          <h1 className="text-2xl md:text-3xl font-bold text-navy">{title}</h1>
          <p className="mt-1 text-xs text-slate-500">{ui.updated} {formatDate(LEGAL.updatedAt, { dateStyle: 'long' })}</p>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
            {intro.map((p, i) => <p key={i}>{fill(p, ui.missing)}</p>)}
          </div>
        </header>

        {sections.length > 3 && (
          <nav aria-label={ui.toc} className="mx-4 md:mx-0 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="mb-2 text-sm font-semibold text-navy">{ui.toc}</h2>
            <ol className="grid gap-1 text-sm sm:grid-cols-2">
              {sections.map((s) => (
                <li key={s.id}><a href={`#${s.id}`} className="text-brand hover:underline">{s.title}</a></li>
              ))}
            </ol>
          </nav>
        )}

        <div className="mx-4 md:mx-0 rounded-2xl border border-slate-200 bg-white p-5 md:p-8">
          <div className="flex flex-col gap-7">
            {sections.map((s) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-t`} className="scroll-mt-24">
                <h2 id={`${s.id}-t`} className="mb-2 text-lg font-bold text-navy">{s.title}</h2>
                <div className="space-y-3 text-sm leading-relaxed text-slate-700">
                  {s.blocks.map((b, i) => <Block key={i} block={b} missing={ui.missing} />)}
                </div>
              </section>
            ))}
          </div>
          <p className="mt-8 border-t border-slate-100 pt-4 text-sm text-slate-600">{fill(ui.contact, ui.missing)}</p>
        </div>

        <nav aria-label={ui.otherDocs} className="mx-4 md:mx-0 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-500">{ui.otherDocs} :</span>
          {others.map((k) => (
            <Link key={k} href={HREF[k]} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 font-medium text-navy hover:border-brand">
              {texts.docs[k].title}
            </Link>
          ))}
        </nav>
      </article>
    </ShellColumns>
  );
}
