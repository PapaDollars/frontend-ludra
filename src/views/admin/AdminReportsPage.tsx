'use client';

import { useCallback, useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { formatShortStamp } from '@/utilis/format';
import { adminService } from '@/services/admin.service';
import type { AdminReport, AdminReview, ReportDecision, ReportReason, ReviewDecision } from '@/types';
import { Pill } from '@/components/ui/Pill';
import { useToast } from '@/components/ui/Toast';
import { AdminCard, AdminGate, AdminHeader, DecisionDialog, EmptyRow, TabBar, useAdminGuard } from '@/components/admin/AdminParts';


type Tab = 'reports' | 'reviews';

/** Signalements (annonces, utilisateurs, messages) et avis signalés. */
export default function AdminReportsPage() {
  const { t } = useTranslation();
  const reasonLabel = (r: ReportReason) => t(`admin.reports.reason.${r}`);
  const targetLabel = (k: string) => t(`admin.reports.target.${k}`);
  const guard = useAdminGuard(['handle_reports', 'moderate_reviews']);
  const [tab, setTab] = useState<Tab>('reports');
  const [reports, setReports] = useState<AdminReport[] | null>(null);
  const [reviews, setReviews] = useState<AdminReview[] | null>(null);
  const [report, setReport] = useState<AdminReport | null>(null);
  const [review, setReview] = useState<AdminReview | null>(null);
  const { show: showToast, node: toastNode } = useToast();

  useEffect(() => { if (guard.allowed && !guard.can('handle_reports')) setTab('reviews'); }, [guard.allowed]); // eslint-disable-line react-hooks/exhaustive-deps

  const load = useCallback(() => {
    if (guard.can('handle_reports')) adminService.reports().then(setReports).catch(() => setReports([]));
    if (guard.can('moderate_reviews')) adminService.reviews().then(setReviews).catch(() => setReviews([]));
  }, [guard.allowed]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (guard.allowed) load(); }, [guard.allowed, load]);

  const tabs = [
    ...(guard.can('handle_reports') ? [{ value: 'reports' as Tab, label: t('admin.dashboard.reports'), count: reports?.length }] : []),
    ...(guard.can('moderate_reviews') ? [{ value: 'reviews' as Tab, label: t('admin.reports.reportedReviews'), count: reviews?.length }] : []),
  ];

  return (
    <AdminGate guard={guard}>
      <AdminHeader title={t('shell.admin.reports')} subtitle={t('admin.reports.subtitle')} />
      <TabBar<Tab> label={t('admin.reports.queues')} value={tab} onChange={setTab} tabs={tabs} />

      {tab === 'reports' && (
        <AdminCard>
          {reports === null ? <EmptyRow>{t('shell.bell.loading')}</EmptyRow> : reports.length === 0 ? <EmptyRow>{t('admin.reports.none')}</EmptyRow> : (
            <ul className="divide-y divide-slate-100">
              {reports.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="min-w-[220px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Pill tone="neutral-soft">{targetLabel(r.targetType)}</Pill>
                      <Pill tone={r.reason === 'arnaque' ? 'danger' : 'caution-soft'}>{reasonLabel(r.reason)}</Pill>
                      {r.reportsOnTarget > 1 && <span className="text-xs font-semibold text-red-600">{t('admin.reports.onTarget', { count: r.reportsOnTarget })}</span>}
                    </div>
                    <p className="mt-1 text-sm font-medium text-navy">{r.targetLabel}</p>
                    {r.details && <p className="text-xs text-slate-600">« {r.details} »</p>}
                    <p className="text-xs text-slate-400">{t('admin.reports.by', { name: r.reporterName })} · {formatShortStamp(r.createdAt)}</p>
                  </div>
                  <button type="button" onClick={() => setReport(r)} className="h-8 px-3 rounded-lg bg-brand text-white text-xs font-semibold">{t('admin.reports.handle')}</button>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>
      )}

      {tab === 'reviews' && (
        <AdminCard>
          {reviews === null ? <EmptyRow>{t('shell.bell.loading')}</EmptyRow> : reviews.length === 0 ? <EmptyRow>{t('admin.reports.noReviews')}</EmptyRow> : (
            <ul className="divide-y divide-slate-100">
              {reviews.map((r) => (
                <li key={r.review.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="min-w-[220px] flex-1">
                    <p className="text-sm text-navy"><strong>{r.review.author.name}</strong> {t('admin.reports.on')} <strong>{r.subjectName}</strong>
                      <span className="ml-2 inline-flex text-amber-400" aria-label={t('reviews.card.outOf5', { n: r.review.rating })}>{Array.from({ length: r.review.rating }, (_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}</span>
                    </p>
                    <p className="text-sm text-slate-600">« {r.review.comment} »</p>
                    <p className="text-xs text-slate-400">{t('admin.reports.count', { count: r.reportsCount })} : {r.reasons.map((x) => reasonLabel(x)).join(', ')} · {formatShortStamp(r.review.createdAt)}</p>
                  </div>
                  <button type="button" onClick={() => setReview(r)} className="h-8 px-3 rounded-lg bg-brand text-white text-xs font-semibold">{t('admin.decide')}</button>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>
      )}

      {report && (
        <DecisionDialog<ReportDecision>
          open onOpenChange={(o) => { if (!o) setReport(null); }}
          title={t('admin.reports.reportTitle', { label: report.targetLabel })}
          description={`${reasonLabel(report.reason)} · ${targetLabel(report.targetType)}`}
          options={[
            { value: 'dismiss', label: t('admin.reports.dismiss') },
            { value: 'warn_user', label: t('admin.reports.warn'), negative: true },
            { value: 'remove_content', label: t('admin.reports.removeContent'), negative: true },
            { value: 'suspend_user', label: t('admin.users.suspendAccount'), negative: true },
          ]}
          onConfirm={async (d, reason) => { await adminService.reportDecision(guard.actor, report.id, d, reason); showToast(t('admin.decisionSaved')); load(); }}
        />
      )}
      {review && (
        <DecisionDialog<ReviewDecision>
          open onOpenChange={(o) => { if (!o) setReview(null); }}
          title={t('reviews.card.by', { name: review.review.author.name })}
          description={t('admin.reports.about', { name: review.subjectName })}
          options={[{ value: 'keep', label: t('admin.reports.keep') }, { value: 'remove', label: t('admin.reports.remove'), negative: true }]}
          onConfirm={async (d, reason) => { await adminService.reviewDecision(guard.actor, review.review.id, d, reason); showToast(d === 'remove' ? t('admin.reports.removed') : t('admin.reports.kept')); load(); }}
        />
      )}
      {toastNode}
    </AdminGate>
  );
}
