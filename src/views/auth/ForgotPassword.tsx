'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Mail } from 'lucide-react';
import { authService } from '@/services/auth.service';
import { Field } from '@/components/ui/Form';
import URL from '@/utilis/url/url_front';
import { AuthAlert, AuthButton, AuthCard, AuthStatus, IconInput } from './components/AuthUI';

function BackToLogin() {
  const { t } = useTranslation();
  return (
    <Link href={URL.auth.login} className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
      <ArrowLeft className="w-4 h-4" /> {t('auth.forgot.back')}
    </Link>
  );
}
const backToLogin = <BackToLogin />;

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await authService.forgotPassword(email.trim().toLowerCase());
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic'));
    } finally {
      setIsLoading(false);
    }
  };

  if (sent) {
    return (
      <AuthCard>
        <AuthStatus tone="success" title={t('auth.forgot.sentTitle')} action={backToLogin}>
          <p>
            {t('auth.forgot.sentBefore')} <strong className="text-navy break-all">{email}</strong>{t('auth.forgot.sentAfter')}
          </p>
          <p className="mt-2 text-xs text-slate-400">{t('auth.forgot.spam')}</p>
        </AuthStatus>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={t('auth.forgot.title')}
      subtitle={t('auth.forgot.subtitle')}
      footer={backToLogin}
    >
      {error && <AuthAlert>{error}</AuthAlert>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label={t('auth.register.email')} htmlFor="email">
          <IconInput
            icon={Mail}
            id="email"
            type="email"
            autoComplete="email"
            required
            disabled={isLoading}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('auth.placeholder.email')}
          />
        </Field>
        <AuthButton loading={isLoading}>{isLoading ? t('auth.sending') : t('auth.forgot.send')}</AuthButton>
      </form>
    </AuthCard>
  );
}
