'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { BadgeCheck, Phone, User } from 'lucide-react';

import { authService } from '@/services/auth.service';
import { ApiError } from '@/lib/api';
import { Field, errorProps } from '@/components/ui/Form';
import { googleProfileSchema, type GoogleProfileForm } from '@/utilis/auth_validations';
import URL from '@/utilis/url/url_front';
import { useSafeSession } from '@/hooks/useSafeSession';
import { AuthAlert, AuthButton, AuthCard, AuthConsent, AuthStatus, IconInput } from './components/AuthUI';
import { clearPendingSignup, readPendingSignup, startBackendSession, type PendingGoogleSignup } from './googleAuth';

/**
 * Nouvel utilisateur Google : Google a validé l'email, il reste le numéro de téléphone (obligatoire).
 * Le compte n'est créé qu'à l'envoi de ce formulaire : sans numéro, pas d'accès à l'application.
 */
export default function CompleteProfilePage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { status } = useSafeSession();
  const [pending, setPending] = useState<PendingGoogleSignup | null | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const form = useForm<GoogleProfileForm>({ resolver: zodResolver(googleProfileSchema) });
  const errors = form.formState.errors;
  const msg = (m?: string) => (m ? t(m) : undefined);

  useEffect(() => {
    const data = readPendingSignup();
    setPending(data);
    if (data) form.reset({ name: data.profile.name || '', phone: '' });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Déjà connecté (ex. retour arrière après création) : rien à compléter
  useEffect(() => {
    if (status === 'authenticated' && !isLoading) router.replace(URL.v2.feed);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const onSubmit = async (data: GoogleProfileForm) => {
    if (!pending) return;
    setIsLoading(true);
    setError('');
    try {
      const res = await authService.googleComplete({ signupToken: pending.signupToken, name: data.name, phone: data.phone });
      await startBackendSession(res.accessToken, res.refreshToken);
      clearPendingSignup();
      router.replace(pending.redirect || URL.v2.feed);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'GOOGLE_SIGNUP_EXPIRED') {
        clearPendingSignup();
        setPending(null);
      } else {
        setError(err instanceof Error && err.message ? err.message : t('auth.register.failed'));
      }
      setIsLoading(false);
    }
  };

  if (pending === undefined) {
    return <p className="text-sm text-slate-500">{t('shell.bell.loading')}</p>;
  }

  if (!pending) {
    return (
      <AuthCard>
        <AuthStatus
          tone="error"
          title={t('auth.google.expiredTitle')}
          action={<Link href={URL.auth.login} className="inline-flex h-11 items-center justify-center rounded-lg bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-700">{t('auth.google.restart')}</Link>}
        >
          {t('auth.google.expiredText')}
        </AuthStatus>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={t('auth.google.completeTitle')}
      subtitle={t('auth.google.completeSubtitle')}
      footer={
        <Link href={URL.auth.login} onClick={clearPendingSignup} className="font-medium text-slate-500 hover:text-navy hover:underline">
          {t('auth.google.cancel')}
        </Link>
      }
    >
      <p className="mb-5 flex items-center gap-2 rounded-xl bg-trust-50 px-3 py-2 text-xs font-medium text-green-800">
        {pending.profile.avatar
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={pending.profile.avatar} alt="" referrerPolicy="no-referrer" className="h-6 w-6 shrink-0 rounded-full" />
          : <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />}
        <span>{t('auth.google.connectedAs')} <span className="break-all font-semibold">{pending.profile.email}</span></span>
      </p>
      {error && <AuthAlert>{error}</AuthAlert>}

      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Field label={t('auth.register.name')} htmlFor="gp-name" error={msg(errors.name?.message)}>
          <IconInput icon={User} autoComplete="name" placeholder={t('auth.placeholder.name')} disabled={isLoading}
            {...form.register('name')} {...errorProps('gp-name', errors.name?.message)} />
        </Field>
        <Field label={t('auth.register.phone')} htmlFor="gp-phone" error={msg(errors.phone?.message)} hint={t('auth.google.phoneHint')}>
          <IconInput icon={Phone} type="tel" autoComplete="tel" inputMode="tel" placeholder="+237612345678" disabled={isLoading} autoFocus
            {...form.register('phone')} {...errorProps('gp-phone', errors.phone?.message)} />
        </Field>
        <AuthButton loading={isLoading}>{isLoading ? t('auth.register.loading') : t('auth.google.completeSubmit')}</AuthButton>
      </form>
      <AuthConsent />
    </AuthCard>
  );
}
