'use client';

import { useEffect, useState } from 'react';
import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { refLabel, planLabel } from '@/language/i18n';

import { cn } from '@/utilis/utils';
import { adminService } from '@/services/admin.service';
import type { AdminSettings, PlanAudience } from '@/types';
import { NumberInput } from '@/components/ui/Form';
import { useToast } from '@/components/ui/Toast';
import { AdminCard, AdminGate, AdminHeader, EmptyRow, useAdminGuard } from '@/components/admin/AdminParts';

const AUDIENCES: PlanAudience[] = ['owner_agent', 'candidate', 'recruiter'];

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cn('relative w-9 h-5 rounded-full transition shrink-0', checked ? 'bg-trust' : 'bg-slate-300')}>
      <span className={cn('absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition', checked ? 'left-[18px]' : 'left-0.5')} />
    </button>
  );
}

/** Paramètres produit (M16) : aucun prix critique codé en dur côté front. */
export default function AdminSettingsPage() {
  const { t } = useTranslation();
  const audienceLabel = (a: PlanAudience) => t(`admin.settings.audience.${a}`);
  const guard = useAdminGuard(['manage_settings']);
  const [s, setS] = useState<AdminSettings | null>(null);
  const [saved, setSaved] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const { show: showToast, node: toastNode } = useToast();

  useEffect(() => {
    if (guard.allowed) adminService.settings().then((x) => { setS(x); setSaved(JSON.stringify(x)); }).catch(() => setError(t('admin.settings.unavailable')));
  }, [guard.allowed]);

  if (!s) return <AdminGate guard={guard}><AdminHeader title={t('shell.admin.settings')} /><AdminCard><EmptyRow>{error ?? t('shell.bell.loading')}</EmptyRow></AdminCard></AdminGate>;

  const dirty = JSON.stringify(s) !== saved;
  const unlockOut = s.contactUnlock.price < s.contactUnlock.min || s.contactUnlock.price > s.contactUnlock.max;

  const setPlan = (code: string, patch: Partial<AdminSettings['plans'][number]>) =>
    setS({ ...s, plans: s.plans.map((p) => (p.code === code ? { ...p, ...patch } : p)) });

  const setRecommended = (audience: PlanAudience, code: string) =>
    setS({ ...s, plans: s.plans.map((p) => (p.audience === audience ? { ...p, recommended: p.code === code } : p)) });

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const next = await adminService.saveSettings(guard.actor, s);
      setS(next);
      setSaved(JSON.stringify(next));
      showToast(t('admin.settings.saved'));
    } catch (e) { setError(e instanceof Error ? e.message : t('account.s.saveFailed')); }
    finally { setSaving(false); }
  };

  const audiences = AUDIENCES;

  return (
    <AdminGate guard={guard}>
      <AdminHeader
        title={t('admin.dashboard.productSettings')}
        subtitle={t('admin.settings.subtitle')}
        actions={<button type="button" onClick={save} disabled={!dirty || saving || unlockOut} className="h-10 px-5 rounded-lg bg-brand text-white text-sm font-semibold disabled:opacity-40">{saving ? t('common.saving') : t('admin.settings.save')}</button>}
      />
      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <AdminCard title={t('admin.dashboard.contactUnlock')}>
          <label htmlFor="unlock-price" className="text-xs font-medium text-slate-500">{t('admin.settings.pricePerListing')}</label>
          <div className="mt-1 flex items-center gap-3">
            <NumberInput id="unlock-price" value={s.contactUnlock.price} step={50} onValueChange={(v) => setS({ ...s, contactUnlock: { ...s.contactUnlock, price: v ?? 0 } })}
              aria-invalid={unlockOut || undefined} aria-describedby="unlock-help" className="!w-32" />
            <span id="unlock-help" className={cn('text-xs', unlockOut ? 'text-red-600' : 'text-slate-500')}>{t('admin.settings.range', { min: s.contactUnlock.min, max: s.contactUnlock.max })}</span>
          </div>
        </AdminCard>

        <AdminCard title={t('admin.settings.ranking')}>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="organic" className="text-xs font-medium text-slate-500">{t('admin.settings.organic')}</label>
              <NumberInput id="organic" value={s.ranking.organicQuotaPercent} min={50} max={100} onValueChange={(v) => setS({ ...s, ranking: { ...s.ranking, organicQuotaPercent: v ?? 0 } })} />
            </div>
            <div>
              <label htmlFor="boost" className="text-xs font-medium text-slate-500">{t('admin.settings.boost')}</label>
              <NumberInput id="boost" value={s.ranking.maxPlanBoostPercent} min={0} max={50} onValueChange={(v) => setS({ ...s, ranking: { ...s.ranking, maxPlanBoostPercent: v ?? 0 } })} />
            </div>
          </div>
          <p className="mt-2 flex gap-1.5 text-[11px] text-slate-500"><Info className="w-3.5 h-3.5 shrink-0" /> {t('admin.settings.boostNote')}</p>
        </AdminCard>

        <AdminCard title={t('admin.settings.plans')} className="lg:col-span-2">
          <div className="flex flex-col gap-5">
            {audiences.map((aud) => (
              <div key={aud}>
                <h3 className="mb-2 text-sm font-semibold text-navy">{audienceLabel(aud)}</h3>
                {/* Grille : colonnes alignées dès sm ; sur mobile chaque plan devient une carte (nom + actif, puis prix, durée, conseillé). */}
                <div className="hidden sm:grid grid-cols-[minmax(0,1fr)_8rem_7rem_5.5rem_4rem] gap-x-3 py-1 text-xs font-medium text-slate-500">
                  <span>{t('admin.settings.col.plan')}</span><span>{t('admin.settings.col.price')}</span><span>{t('admin.settings.col.duration')}</span><span>{t('plans.card.recommended')}</span><span>{t('admin.settings.col.active')}</span>
                </div>
                <ul className="divide-y divide-slate-100 text-sm">
                  {s.plans.filter((p) => p.audience === aud).map((p) => (
                    <li key={p.code} className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_8rem_7rem_5.5rem_4rem] items-center gap-x-3 gap-y-2 py-2.5 sm:py-2">
                      <span className="font-medium text-navy">{planLabel(p.name, p.code)}</span>
                      <span className="justify-self-end sm:justify-self-start sm:order-last">
                        {p.rank === 0 ? <span className="text-xs text-slate-400">{t('admin.settings.always')}<span className="sm:hidden"> {t('admin.settings.activeLower')}</span></span> : <Switch label={t('admin.settings.planActive', { name: planLabel(p.name, p.code) })} checked={p.active} onChange={(v) => setPlan(p.code, { active: v })} />}
                      </span>
                      <span className="col-span-2 sm:col-span-1 flex flex-wrap items-center gap-x-4 gap-y-2 sm:contents">
                        <span>
                          {p.rank === 0 ? <span className="text-slate-400">{t('account.free')}</span> : (
                            <NumberInput aria-label={t('admin.settings.planPrice', { name: planLabel(p.name, p.code), audience: audienceLabel(aud) })} value={p.price} step={500} onValueChange={(v) => setPlan(p.code, { price: v ?? 0 })} className="!w-28 h-9" />
                          )}
                        </span>
                        <span className="text-slate-500">{p.rank === 0 ? '—' : p.period === 'month' ? t('admin.settings.monthly') : t('plans.card.days', { count: p.durationDays })}</span>
                        <label className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                          <input type="radio" name={`reco-${aud}`} aria-label={t('admin.settings.planRecommended', { name: planLabel(p.name, p.code) })} checked={p.recommended} onChange={() => setRecommended(aud, p.code)} />
                          <span className="sm:sr-only">{t('plans.card.recommended')}</span>
                        </label>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard title={t('admin.settings.categories')} className="lg:col-span-2">
          <ul className="grid gap-2 sm:grid-cols-2">
            {s.serviceCategories.map((c) => (
              <li key={c.code} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2 text-sm">
                <span className="text-navy">{refLabel('serviceCategory', c.code, c.label)} <span className="text-xs text-slate-400">· {t('services.providers', { count: c.providerCount })}{c.regulated && ` · ${t('admin.settings.regulated')}`}</span></span>
                <Switch label={t('admin.settings.categoryActive', { name: refLabel('serviceCategory', c.code, c.label) })} checked={c.active} onChange={(v) => setS({ ...s, serviceCategories: s.serviceCategories.map((x) => (x.code === c.code ? { ...x, active: v } : x)) })} />
              </li>
            ))}
          </ul>
        </AdminCard>
      </div>
      {toastNode}
    </AdminGate>
  );
}
