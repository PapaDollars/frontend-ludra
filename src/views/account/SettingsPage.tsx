'use client';

import { ChangeEvent, FormEvent, ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Loader2, LogOut, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatDate } from '@/utilis/format';

import { cn } from '@/utilis/utils';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useLogout } from '@/hooks/useLogout';
import { accountService } from '@/services/account.service';
import { searchService } from '@/services/search.service';
import type { AccountProfile, NotificationPreferences, SearchOptions } from '@/types';
import { ShellColumns } from '@/components/shell/ShellColumns';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { Field, SelectInput, TextInput, errorProps } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { normalizeCmPhone } from '@/components/payment/MobileMoneyCheckout';
import { PAYMENTS_ENABLED } from '@/lib/features';
import { disablePush, enablePush, isStandalone, pushState, setNotificationPrefsCache, type EnableResult } from '@/lib/notifications';

function Card({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mx-4 md:mx-0 rounded-2xl border border-slate-200 bg-white p-4 md:p-5 scroll-mt-20">
      <h2 id={`${id}-title`} className="font-semibold text-navy">{title}</h2>
      {description && <p className="text-xs text-slate-500 mb-3">{description}</p>}
      <div className={description ? '' : 'mt-3'}>{children}</div>
    </section>
  );
}

function Toggle({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; disabled?: boolean }) {
  return (
    <label className={cn('flex items-center justify-between gap-3 py-2 text-sm text-navy', disabled ? 'opacity-50' : 'cursor-pointer')}>
      <span className="min-w-0">
        {label}
        {hint && <span className="block text-xs text-slate-500">{hint}</span>}
      </span>
      <button
        type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)}
        className={cn('relative w-10 h-6 rounded-full transition shrink-0', checked ? 'bg-brand' : 'bg-slate-300')}
      >
        <span className={cn('absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition', checked ? 'left-[18px]' : 'left-0.5')} />
      </button>
    </label>
  );
}

/** Paramètres : profil public, coordonnées privées, notifications, sécurité, données (M15). */
export default function SettingsPage() {
  const { t } = useTranslation();
  const { ready, user } = useRequireAuth();
  const logout = useLogout();
  const fallback = useMemo(() => ({ name: user?.name ?? undefined, email: user?.email ?? undefined, phone: user?.phone, city: user?.city }), [user?.name, user?.email, user?.phone, user?.city]);
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [form, setForm] = useState({ name: '', city: '', phone: '', whatsapp: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [prefs, setPrefs] = useState<NotificationPreferences | null>(null);
  const [options, setOptions] = useState<SearchOptions | null>(null);
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' });
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const { show: showToast, node: toastNode } = useToast();

  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!ready) return;
    setLoadError(null);
    accountService.profile(fallback).then((p) => {
      setProfile(p);
      setForm({ name: p.name, city: p.city ?? '', phone: p.phone ?? '', whatsapp: p.whatsapp ?? '' });
    }).catch((e) => setLoadError(e instanceof Error ? e.message : t('account.s.profileUnavailable')));
    accountService.preferences().then(setPrefs).catch(() => undefined);
    searchService.getOptions().then(setOptions).catch(() => undefined);
  }, [ready, fallback, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = t('account.s.nameRequired');
    if (form.phone && !normalizeCmPhone(form.phone)) errs.phone = t('account.s.phoneInvalid');
    if (form.whatsapp && !normalizeCmPhone(form.whatsapp)) errs.whatsapp = t('account.s.whatsappInvalid');
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving('profile');
    try {
      setProfile(await accountService.updateProfile(fallback, {
        name: form.name.trim(), city: form.city || undefined,
        phone: form.phone ? `+237${normalizeCmPhone(form.phone)}` : undefined,
        whatsapp: form.whatsapp ? `+237${normalizeCmPhone(form.whatsapp)}` : null,
      }));
      showToast(t('account.s.profileSaved'));
    } catch (err) { showToast(err instanceof Error ? err.message : t('account.s.saveFailed')); }
    finally { setSaving(null); }
  };

  const onAvatar = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) return showToast(t('account.s.photoRules'));
    try { setProfile(await accountService.uploadAvatar(fallback, file)); showToast(t('account.s.photoUpdated')); } catch { showToast(t('account.s.uploadFailed')); }
  };

  const savePrefs = async (next: NotificationPreferences) => {
    setPrefs(next);
    setNotificationPrefsCache(next);
    try { await accountService.setPreferences(next); } catch { showToast(t('account.s.prefsFailed')); }
  };

  // Notifications push de cet appareil (téléphone ou navigateur)
  const [device, setDevice] = useState<EnableResult | 'error' | null>(null);
  const [deviceError, setDeviceError] = useState('');
  const [activating, setActivating] = useState(false);
  useEffect(() => { if (ready) pushState().then(setDevice).catch(() => setDevice('unsupported')); }, [ready]);

  /** Demande l'autorisation et abonne cet appareil ; chaque issue est affichée (jamais un clic sans effet). */
  const activateDevice = async () => {
    setActivating(true);
    setDeviceError('');
    try {
      // Filet de sécurité : jamais plus d'une minute d'attente, quoi qu'il arrive sur l'appareil
      const state = await Promise.race([
        enablePush(),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 60_000)),
      ]);
      setDevice(state);
      if (state === 'on') showToast(t('account.s.push.enabledToast'));
    } catch (err) {
      setDevice('error');
      setDeviceError(err instanceof Error ? (err.name && err.name !== 'Error' ? err.name : err.message) : '');
    } finally {
      setActivating(false);
    }
  };

  /** Interrupteur principal : notifications (push + son) activées ou non. */
  const toggleNotifications = async (on: boolean) => {
    if (!prefs) return;
    if (on) {
      // Activation lancée en premier, dans le clic (exigé par Safari / Samsung Internet), puis enregistrement
      const activation = activateDevice();
      await savePrefs({ ...prefs, channels: { ...prefs.channels, push: true } });
      await activation;
    } else {
      await savePrefs({ ...prefs, channels: { ...prefs.channels, push: false } });
      await disablePush();
      setDevice(await pushState());
    }
  };

  // Installée sur l'écran d'accueil : les réglages se trouvent dans les infos de l'application
  const deviceText = (state: string) => {
    if (state === 'denied' && isStandalone()) return t('account.s.push.device.deniedApp');
    if (state === 'error') return t('account.s.push.device.error', { reason: deviceError || '—' });
    return t(`account.s.push.device.${state}`);
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (pwd.next.length < 8) return setPwdError(t('account.s.pwdMin'));
    if (pwd.next !== pwd.confirm) return setPwdError(t('auth.validation.passwords_match'));
    setPwdError(null);
    setSaving('pwd');
    try { await accountService.changePassword(pwd.current, pwd.next); setPwd({ current: '', next: '', confirm: '' }); showToast(t('account.s.pwdChanged')); }
    catch (err) { setPwdError(err instanceof Error ? err.message : t('account.items.editFailed')); }
    finally { setSaving(null); }
  };

  const logoutAll = async () => {
    try { await accountService.logoutAll(); showToast(t('account.s.loggedOutAll')); await logout(); } catch { showToast(t('messages.view.actionFailed')); }
  };

  const toggleDeletion = async (requested: boolean) => {
    try { setProfile(await accountService.setDeletionRequested(fallback, requested)); setDeleteOpen(false); showToast(requested ? t('account.s.deletionSaved') : t('account.s.deletionCancelled')); }
    catch { showToast(t('messages.view.actionFailed')); }
  };

  if (!ready || !profile) {
    return (
      <ShellColumns>
        <div className="flex h-[50vh] flex-col items-center justify-center gap-3 px-4 text-center">
          {loadError ? (
            <>
              <p className="text-sm text-slate-600">{t('account.s.profileUnavailable')} — {loadError}</p>
              <button type="button" onClick={() => setAttempt((n) => n + 1)} className="h-9 px-4 rounded-lg bg-brand text-white text-sm font-semibold">{t('common.retry')}</button>
            </>
          ) : <Loader2 className="w-6 h-6 animate-spin text-brand" />}
        </div>
        {toastNode}
      </ShellColumns>
    );
  }

  const set = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <ShellColumns>
      <div className="flex flex-col gap-4 pt-3 md:pt-0">
        <h1 className="px-4 md:px-0 text-xl font-bold text-navy">{t('account.settings')}</h1>

        <Card id="profil" title={t('account.s.profile')} description={t('account.s.profileHint')}>
          <form onSubmit={saveProfile} className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <UserAvatar name={profile.name} src={profile.avatar} size="lg" />
              <button type="button" onClick={() => fileInput.current?.click()} className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 text-sm font-semibold text-navy"><Camera className="w-4 h-4" /> {t('account.s.changePhoto')}</button>
              <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={onAvatar} className="hidden" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label={t('account.s.displayName')} htmlFor="s-name" error={errors.name} required>
                <TextInput {...errorProps('s-name', errors.name)} value={form.name} maxLength={60} onChange={set('name')} />
              </Field>
              <Field label={t('search.f.city')} htmlFor="s-city">
                <SelectInput id="s-city" value={form.city} onChange={set('city')}>
                  <option value="">—</option>
                  {options?.cities.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
                </SelectInput>
              </Field>
            </div>
            <h3 className="text-sm font-semibold text-navy">{t('account.s.privateContact')}</h3>
            <p className="-mt-3 text-xs text-slate-500">{PAYMENTS_ENABLED ? t('account.s.privateHintPaid') : t('account.s.privateHint')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label={t('account.s.email')} htmlFor="s-email" hint={t('account.s.emailHint')}>
                <TextInput id="s-email" value={profile.email} disabled />
              </Field>
              <Field label={t('account.s.phone')} htmlFor="s-phone" error={errors.phone}>
                <TextInput {...errorProps('s-phone', errors.phone)} type="tel" value={form.phone} onChange={set('phone')} placeholder="6 77 12 34 56" />
              </Field>
              <Field label="WhatsApp" htmlFor="s-whatsapp" error={errors.whatsapp}>
                <TextInput {...errorProps('s-whatsapp', errors.whatsapp)} type="tel" value={form.whatsapp} onChange={set('whatsapp')} placeholder={t('publish.details.optional')} />
              </Field>
            </div>
            <button type="submit" disabled={saving === 'profile'} className="self-end h-10 px-5 rounded-lg bg-brand text-white text-sm font-semibold disabled:opacity-60">
              {saving === 'profile' ? t('common.saving') : t('search.save')}
            </button>
          </form>
        </Card>

        {prefs && (
          <Card id="notifications" title={t('shell.bell.title')} description={t('account.s.notifHint')}>
            {/* État de CET appareil, juste sous le titre : visible sans faire défiler */}
            {prefs.channels.push && device && device !== 'on' && (
              <div role="status" className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
                <span className="flex-1 min-w-[200px]">{deviceText(device)}</span>
                {['off', 'dismissed', 'error'].includes(device) && (
                  <button type="button" onClick={activateDevice} disabled={activating}
                    className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg bg-brand text-white text-xs font-semibold disabled:opacity-60">
                    {activating && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                    {activating ? t('account.s.push.activating') : device === 'off' ? t('account.s.push.enableDevice') : t('account.s.push.retry')}
                  </button>
                )}
              </div>
            )}
            <div className="divide-y divide-slate-100">
              <Toggle label={t('account.s.push.master')} hint={t('account.s.push.masterHint')} checked={prefs.channels.push}
                onChange={toggleNotifications} />
              <Toggle label={t('account.s.push.sound')} hint={t('account.s.push.soundHint')} checked={prefs.channels.push && prefs.sound}
                disabled={!prefs.channels.push} onChange={(v) => savePrefs({ ...prefs, sound: v })} />
            </div>
            {prefs.channels.push && (
              <>
                <p className="mt-4 mb-1 text-xs font-medium text-slate-500">{t('account.s.push.types')}</p>
                <div className="divide-y divide-slate-100">
                  <Toggle label={t('account.s.n.messages')} checked={prefs.newMessages} onChange={(v) => savePrefs({ ...prefs, newMessages: v })} />
                  <Toggle label={t('account.s.n.searchAlerts')} checked={prefs.searchAlerts} onChange={(v) => savePrefs({ ...prefs, searchAlerts: v })} />
                  <Toggle label={t('account.s.n.reviews')} checked={prefs.reviews} onChange={(v) => savePrefs({ ...prefs, reviews: v })} />
                  {PAYMENTS_ENABLED && <Toggle label={t('account.s.n.payments')} checked={prefs.payments} onChange={(v) => savePrefs({ ...prefs, payments: v })} />}
                  <Toggle label={t('account.s.n.marketing')} checked={prefs.marketing} onChange={(v) => savePrefs({ ...prefs, marketing: v })} />
                </div>
              </>
            )}
          </Card>
        )}

        <Card id="securite" title={t('account.s.security')}>
          <form onSubmit={changePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <Field label={t('account.s.currentPwd')} htmlFor="pwd-current">
              <TextInput id="pwd-current" type="password" autoComplete="current-password" value={pwd.current} onChange={(e) => setPwd({ ...pwd, current: e.target.value })} required />
            </Field>
            <Field label={t('account.s.newPwd')} htmlFor="pwd-next">
              <TextInput id="pwd-next" type="password" autoComplete="new-password" value={pwd.next} onChange={(e) => setPwd({ ...pwd, next: e.target.value })} required />
            </Field>
            <Field label={t('account.s.confirmPwd')} htmlFor="pwd-confirm">
              <TextInput id="pwd-confirm" type="password" autoComplete="new-password" value={pwd.confirm} onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} required />
            </Field>
            {pwdError && <p role="alert" className="sm:col-span-3 text-xs text-red-600">{pwdError}</p>}
            <button type="submit" disabled={saving === 'pwd'} className="sm:col-span-3 justify-self-end h-10 px-5 rounded-lg border border-brand text-brand text-sm font-semibold disabled:opacity-60">{t('account.s.changePwd')}</button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            <button type="button" onClick={logoutAll} className="h-9 px-3 rounded-lg border border-slate-200 text-sm font-semibold text-navy">{t('account.s.logoutAll')}</button>
            <button type="button" onClick={logout} className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg bg-navy text-white text-sm font-semibold"><LogOut className="w-4 h-4" /> {t('shell.menu.logout')}</button>
          </div>
        </Card>

        <Card id="donnees" title={t('account.s.myData')}>
          {profile.deletionRequestedAt ? (
            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              <ShieldAlert className="w-4 h-4" />
              <span className="flex-1">{t('account.s.deletionRequestedOn', { date: formatDate(profile.deletionRequestedAt), archiveDate: formatDate(profile.deletionScheduledAt || profile.deletionRequestedAt, { dateStyle: 'long', timeStyle: 'short' }) })}</span>
              <button type="button" onClick={() => toggleDeletion(false)} className="h-9 px-3 rounded-lg border border-red-300 bg-white font-semibold">{t('account.s.cancelRequest')}</button>
            </div>
          ) : (
            <button type="button" onClick={() => setDeleteOpen(true)} className="h-9 px-3 rounded-lg border border-red-200 text-sm font-semibold text-red-600 hover:bg-red-50">{t('account.s.requestDeletion')}</button>
          )}
        </Card>
      </div>

      <Modal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={t('account.s.deleteTitle')}
        description={t('account.s.deleteText')}
        footer={(
          <div className="flex gap-2">
            <button type="button" onClick={() => setDeleteOpen(false)} className="flex-1 h-11 rounded-lg border border-slate-200 text-sm font-semibold text-navy">{t('common.cancel')}</button>
            <button type="button" onClick={() => toggleDeletion(true)} className="flex-1 h-11 rounded-lg bg-red-600 text-white text-sm font-semibold">{t('account.s.confirmRequest')}</button>
          </div>
        )}
      >
        <p className="text-sm text-slate-600">{t('account.s.cancelHint')}</p>
      </Modal>
      {toastNode}
    </ShellColumns>
  );
}
