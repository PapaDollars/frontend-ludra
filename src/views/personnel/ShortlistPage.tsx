'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, Loader2, Lock, MessageCircle, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatDate } from '@/utilis/format';

import URL from '@/utilis/url/url_front';
import { PAYMENTS_ENABLED } from '@/lib/features';
import { saveBlob } from '@/utilis/utils';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { candidateService } from '@/services/candidate.service';
import type { ShortlistEntry } from '@/types';
import { ShellColumns } from '@/components/shell/ShellColumns';
import { useToast } from '@/components/ui/Toast';
import { CandidateRow } from './components/CandidateRow';
import { useRecruiterAccess } from './useRecruiterAccess';
import { planLabel } from '@/language/i18n';

/** Shortlist recruteur (forfaits M13) : contact, retrait, export selon droits. */
export default function ShortlistPage() {
  const { t } = useTranslation();
  const { ready } = useRequireAuth();
  const { access } = useRecruiterAccess(ready);
  const [entries, setEntries] = useState<ShortlistEntry[] | null>(null);
  const { show: showToast, node: toastNode } = useToast();

  const canUse = !!access?.rights.shortlist;
  const load = useCallback(() => {
    candidateService.shortlist().then(setEntries).catch((e) => { setEntries([]); showToast(e instanceof Error ? e.message : t('personnel.sl.unavailable')); });
  }, [showToast]);
  useEffect(() => { if (canUse) load(); }, [canUse, load]);

  const remove = async (id: string) => {
    try { setEntries(await candidateService.removeFromShortlist(id)); } catch (e) { showToast(e instanceof Error ? e.message : t('messages.view.actionFailed')); }
  };

  const exportCsv = async () => {
    try { saveBlob(await candidateService.exportShortlist(), 'shortlist-ludra.csv'); } catch (e) { showToast(e instanceof Error ? e.message : t('personnel.sl.exportFailed')); }
  };

  if (!ready || !access) return <ShellColumns><div className="flex h-[50vh] items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-brand" /></div></ShellColumns>;

  return (
    <ShellColumns>
      <div className="flex flex-col gap-4 pt-3 md:pt-0">
        <header className="mx-4 md:mx-0 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-navy">{t('personnel.sl.title')}</h1>
            {access.planName && <p className="text-sm text-slate-500">{t('personnel.sl.plan', { plan: planLabel(access.planName, access.planCode) })} · {t('account.until', { date: formatDate(access.expiresAt!) })}</p>}
          </div>
          {canUse && (
            access.rights.exportShortlist ? (
              <button type="button" onClick={exportCsv} disabled={!entries?.length} className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-navy disabled:opacity-50">
                <Download className="w-4 h-4" /> {t('personnel.sl.export')}
              </button>
            ) : PAYMENTS_ENABLED && (
              <Link href={URL.v2.recruiterPlans} className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-500">
                <Lock className="w-3.5 h-3.5" /> {t('personnel.sl.exportLocked')}
              </Link>
            )
          )}
        </header>

        {!canUse ? (
          <div className="mx-4 md:mx-0 rounded-2xl bg-white border border-slate-200 p-8 text-center">
            {PAYMENTS_ENABLED ? (
              <>
                <p className="font-semibold text-navy mb-1">{t('personnel.sl.reserved')}</p>
                <p className="text-sm text-slate-500 mb-4">{t('personnel.sl.activate')}</p>
                <Link href={URL.v2.recruiterPlans} className="inline-flex h-10 px-5 items-center rounded-lg bg-brand text-white text-sm font-semibold">{t('personnel.recruiter.seePlans')}</Link>
              </>
            ) : (
              <>
                <p className="font-semibold text-navy mb-1">{t('personnel.sl.soon')}</p>
                <p className="text-sm text-slate-500 mb-4">{t('personnel.sl.soonText')}</p>
                <Link href={URL.v2.personnel} className="inline-flex h-10 px-5 items-center rounded-lg bg-brand text-white text-sm font-semibold">{t('personnel.c.seeProfiles')}</Link>
              </>
            )}
          </div>
        ) : entries === null ? (
          <Loader2 className="mx-auto w-5 h-5 animate-spin text-brand" />
        ) : entries.length === 0 ? (
          <p className="mx-4 md:mx-0 rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
            {t('personnel.sl.empty')} <Link href={URL.v2.personnel} className="font-semibold text-brand underline">{t('personnel.sl.browse')}</Link>
          </p>
        ) : (
          <section aria-label={t('personnel.sl.label')} className="flex flex-col gap-3">
            {entries.map(({ candidate: c }) => (
              <CandidateRow key={c.id} c={c} actions={(
                <div className="flex gap-1">
                  <Link href={`${URL.v2.messages}?to=${c.publisher.id}&item=${c.id}`} aria-label={t('personnel.sl.contact', { name: c.publisher.name })} className="w-8 h-8 flex items-center justify-center rounded-lg border border-brand text-brand"><MessageCircle className="w-4 h-4" /></Link>
                  <button type="button" onClick={() => remove(c.id)} aria-label={t('personnel.sl.remove', { name: c.publisher.name })} className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              )} />
            ))}
          </section>
        )}
      </div>
      {toastNode}
    </ShellColumns>
  );
}
