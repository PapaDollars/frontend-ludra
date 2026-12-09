'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useTranslation } from 'react-i18next';
import { Archive, Loader2, LogOut, RotateCcw, Trash2 } from 'lucide-react';

import { accountService } from '@/services/account.service';
import type { AccountProfile } from '@/types';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useLogout } from '@/hooks/useLogout';
import { Modal } from '@/components/ui/Modal';
import { formatDate } from '@/utilis/format';
import URL from '@/utilis/url/url_front';

/**
 * Compte archivé (72 h après une demande de suppression) : plus rien n'est visible dans l'application.
 * Deux choix : réactiver le compte (tout réapparaît) ou le supprimer définitivement (effacement dans 30 jours,
 * annulable jusque-là).
 */
export default function ArchivedAccountPage() {
  const { t } = useTranslation();
  useRequireAuth();
  const { update } = useSession();
  const logout = useLogout();
  const [state, setState] = useState<AccountProfile | null>(null);
  const [busy, setBusy] = useState<'reactivate' | 'purge' | 'cancel' | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState('');

  const load = () => accountService.archiveState().then(setState).catch(() => setError(t('account.archive.loadError')));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Compte actif (ex. réactivé depuis un autre appareil) : rien à faire ici
  useEffect(() => { if (state && !state.archivedAt) window.location.replace(URL.v2.feed); }, [state]);

  const run = async (kind: 'reactivate' | 'purge' | 'cancel') => {
    setBusy(kind);
    setError('');
    try {
      if (kind === 'reactivate') {
        await accountService.reactivate();
        await update(); // session relue tout de suite : l'application redevient accessible
        window.location.replace(URL.v2.account);
        return;
      }
      await accountService.setPurgeRequested(kind === 'purge');
      setConfirmOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('account.archive.actionError'));
    }
    setBusy(null);
  };

  if (!state) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10 text-sm text-slate-500">
        {error || <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> {t('shell.bell.loading')}</span>}
      </div>
    );
  }

  const purgeAt = state.purgeScheduledAt;

  return (
    <div className="mx-auto max-w-xl px-4 py-6 md:py-10">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-8">
        <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-700"><Archive className="h-6 w-6" /></span>
        <h1 className="text-xl md:text-2xl font-bold text-navy">{t('account.archive.title')}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {t('account.archive.text', { date: state.archivedAt ? formatDate(state.archivedAt, { dateStyle: 'long' }) : '' })}
        </p>

        {purgeAt && (
          <p role="status" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {t('account.archive.purgeScheduled', { date: formatDate(purgeAt, { dateStyle: 'long' }) })}
          </p>
        )}
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <div className="mt-6 flex flex-col gap-3">
          <button type="button" onClick={() => run('reactivate')} disabled={busy !== null}
            className="h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-brand text-white text-sm font-semibold hover:bg-brand-700 disabled:opacity-60">
            {busy === 'reactivate' ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
            {t('account.archive.reactivate')}
          </button>
          <p className="-mt-1 text-xs text-slate-500">{t('account.archive.reactivateHint')}</p>

          {purgeAt ? (
            <button type="button" onClick={() => run('cancel')} disabled={busy !== null}
              className="h-11 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-navy disabled:opacity-60">
              {busy === 'cancel' && <Loader2 className="h-4 w-4 animate-spin" />}
              {t('account.archive.cancelPurge')}
            </button>
          ) : (
            <button type="button" onClick={() => setConfirmOpen(true)} disabled={busy !== null}
              className="h-11 inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60">
              <Trash2 className="h-4 w-4" /> {t('account.archive.purge')}
            </button>
          )}

          <button type="button" onClick={logout} className="mt-2 inline-flex items-center justify-center gap-1.5 text-sm font-medium text-slate-500 hover:text-navy">
            <LogOut className="h-4 w-4" /> {t('shell.menu.logout')}
          </button>
        </div>
      </section>
      <p className="mt-4 text-center text-xs text-slate-500">
        <Link href={URL.v2.privacy} className="hover:underline">{t('shell.footer.privacy')}</Link>
        {' · '}
        <Link href={URL.v2.help} className="hover:underline">{t('shell.footer.help')}</Link>
      </p>

      <Modal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t('account.archive.purgeTitle')}
        description={t('account.archive.purgeText')}
        footer={(
          <div className="flex gap-2">
            <button type="button" onClick={() => setConfirmOpen(false)} className="flex-1 h-11 rounded-lg border border-slate-200 text-sm font-semibold text-navy">{t('common.cancel')}</button>
            <button type="button" onClick={() => run('purge')} disabled={busy !== null}
              className="flex-1 h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 text-white text-sm font-semibold disabled:opacity-60">
              {busy === 'purge' && <Loader2 className="h-4 w-4 animate-spin" />}
              {t('account.archive.purgeConfirm')}
            </button>
          </div>
        )}
      >
        <p className="text-sm text-slate-600">{t('account.archive.purgeHint')}</p>
      </Modal>
    </div>
  );
}
