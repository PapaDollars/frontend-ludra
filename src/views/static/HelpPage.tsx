'use client';

import { FormEvent, useState } from 'react';
import { CheckCircle2, ChevronDown, Clock, Mail, MapPin, ShieldAlert } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';

import { useRole } from '@/hooks/useRole';
import { PAYMENTS_ENABLED } from '@/lib/features';
import { supportService, type SupportSubject } from '@/services/support.service';
import { ShellColumns } from '@/components/shell/ShellColumns';
import { Field, SelectInput, TextArea, TextInput, errorProps } from '@/components/ui/Form';

/** Questions fréquentes (clés static.help.faq.<clé>.q / .a), selon que les paiements sont ouverts. */
const FAQ = [
  ...(PAYMENTS_ENABLED ? ['messagingPaid', 'paidNoNumber'] : ['messagingFree']),
  'badge', 'advance', 'salary', 'deleteAccount',
];

const SUBJECTS: SupportSubject[] = ['info', 'annonce', ...(PAYMENTS_ENABLED ? ['paiement' as SupportSubject] : []), 'compte', 'probleme', 'autre'];

/** Aide & contact : FAQ + formulaire support (pages secondaires hors feed, §3.1). */
export default function HelpPage() {
  const { t } = useTranslation();
  const { user } = useRole();
  const [form, setForm] = useState({ name: user?.name ?? '', email: user?.email ?? '', subject: '' as SupportSubject | '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = t('account.s.nameRequired');
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(form.email)) errs.email = t('auth.validation.email_invalid');
    if (!form.subject) errs.subject = t('static.help.subjectRequired');
    if (form.message.trim().length < 20) errs.message = t('static.help.messageMin');
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSending(true);
    setError(null);
    try {
      await supportService.send({ ...form, subject: form.subject as SupportSubject, message: form.message.trim() });
      setSent(true);
    } catch (err) { setError(err instanceof Error ? err.message : t('static.help.sendFailed')); }
    finally { setSending(false); }
  };

  return (
    <ShellColumns>
      <div className="flex flex-col gap-4 pt-3 md:pt-0">
        <h1 className="px-4 md:px-0 text-xl font-bold text-navy">{t('shell.footer.help')}</h1>

        <p className="mx-4 md:mx-0 flex gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span><Trans i18nKey="static.help.scam" components={{ b: <strong /> }} /></span>
        </p>

        <section aria-labelledby="faq" className="mx-4 md:mx-0 rounded-2xl border border-slate-200 bg-white">
          <h2 id="faq" className="px-5 pt-4 pb-2 font-semibold text-navy">{t('static.help.faqTitle')}</h2>
          <ul className="divide-y divide-slate-100">
            {FAQ.map((key) => (
              <li key={key}>
                <details className="group px-5 py-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium text-navy">
                    {t(`static.help.faq.${key}.q`)}<ChevronDown className="w-4 h-4 shrink-0 text-slate-400 transition group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 text-sm text-slate-600">{t(`static.help.faq.${key}.a`)}</p>
                </details>
              </li>
            ))}
          </ul>
        </section>

        <div className="mx-4 md:mx-0 grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
          <section aria-labelledby="contact" className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 id="contact" className="mb-4 font-semibold text-navy">{t('static.help.contactTitle')}</h2>
            {sent ? (
              <div className="py-6 text-center" role="status">
                <CheckCircle2 className="mx-auto mb-2 w-10 h-10 text-trust" />
                <p className="font-semibold text-navy">{t('static.help.sent')}</p>
                <p className="text-sm text-slate-500">{t('static.help.sentText')}</p>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
                <Field label={t('search.saveDialog.name')} htmlFor="h-name" error={errors.name} required>
                  <TextInput {...errorProps('h-name', errors.name)} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
                </Field>
                <Field label={t('account.s.email')} htmlFor="h-email" error={errors.email} required>
                  <TextInput {...errorProps('h-email', errors.email)} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" />
                </Field>
                <Field label={t('static.help.subject')} htmlFor="h-subject" error={errors.subject} required className="sm:col-span-2">
                  <SelectInput {...errorProps('h-subject', errors.subject)} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value as SupportSubject })}>
                    <option value="">{t('publish.choose')}</option>
                    {SUBJECTS.map((v) => <option key={v} value={v}>{t(`static.help.subjects.${v}`)}</option>)}
                  </SelectInput>
                </Field>
                <Field label={t('static.help.message')} htmlFor="h-message" error={errors.message} required className="sm:col-span-2" hint={PAYMENTS_ENABLED ? t('static.help.paymentHint') : undefined}>
                  <TextArea {...errorProps('h-message', errors.message)} value={form.message} maxLength={2000} showCount onChange={(e) => setForm({ ...form, message: e.target.value })} />
                </Field>
                {error && <p role="alert" className="sm:col-span-2 text-sm text-red-600">{error}</p>}
                <button type="submit" disabled={sending} className="sm:col-span-2 justify-self-end h-10 px-6 rounded-lg bg-brand text-white text-sm font-semibold disabled:opacity-60">
                  {sending ? t('reviews.sending') : t('messages.composer.send')}
                </button>
              </form>
            )}
          </section>
          <aside className="rounded-2xl border border-slate-200 bg-white p-5 text-sm">
            <h2 className="mb-3 font-semibold text-navy">{t('static.help.reachUs')}</h2>
            <ul className="flex flex-col gap-3 text-slate-600">
              <li className="flex gap-2"><Mail className="w-4 h-4 text-brand shrink-0 mt-0.5" /><a href="mailto:contact@ludra.cm" className="hover:underline">contact@ludra.cm</a></li>
              <li className="flex gap-2"><Clock className="w-4 h-4 text-brand shrink-0 mt-0.5" />{t('static.help.hours')}</li>
              <li className="flex gap-2"><MapPin className="w-4 h-4 text-brand shrink-0 mt-0.5" />{t('static.help.location')}</li>
            </ul>
          </aside>
        </div>
      </div>
    </ShellColumns>
  );
}
