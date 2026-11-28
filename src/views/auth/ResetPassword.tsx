'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { authService } from '@/services/auth.service';
import { Field } from '@/components/ui/Form';
import URL from '@/utilis/url/url_front';
import { AuthAlert, AuthButton, AuthCard, AuthStatus, PasswordInput } from './components/AuthUI';

const linkButton = 'w-full h-11 rounded-lg bg-brand text-white text-sm font-semibold inline-flex items-center justify-center hover:bg-brand-700';

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams?.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!token) {
    return (
      <AuthCard>
        <AuthStatus tone="error" title={t('auth.reset.invalidTitle')}
          action={<Link href={URL.auth.forgotPassword} className={linkButton}>{t('auth.reset.newRequest')}</Link>}>
          {t('auth.reset.invalidText')}
        </AuthStatus>
      </AuthCard>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError(t('auth.validation.password_min'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('auth.validation.passwords_match'));
      return;
    }
    setIsLoading(true);
    try {
      await authService.resetPassword(token, password, confirmPassword);
      setSuccess(true);
      setTimeout(() => router.push(URL.auth.login), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('auth.reset.expired'));
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <AuthCard>
        <AuthStatus tone="success" title={t('auth.reset.doneTitle')}
          action={<Link href={URL.auth.login} className={linkButton}>{t('auth.reset.loginNow')}</Link>}>
          {t('auth.reset.doneText')}
        </AuthStatus>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t('account.s.newPwd')} subtitle={t('auth.reset.subtitle')}>
      {error && <AuthAlert>{error}</AuthAlert>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label={t('account.s.newPwd')} htmlFor="new-password">
          <PasswordInput icon={Lock} id="new-password" autoComplete="new-password" required disabled={isLoading}
            value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('auth.reset.minPlaceholder')} />
        </Field>
        <Field label={t('auth.register.confirmPassword')} htmlFor="confirm-password">
          <PasswordInput icon={Lock} id="confirm-password" autoComplete="new-password" required disabled={isLoading}
            value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder={t('auth.reset.repeatPlaceholder')} />
        </Field>
        <AuthButton loading={isLoading}>{isLoading ? t('auth.reset.updating') : t('auth.reset.submit')}</AuthButton>
      </form>
    </AuthCard>
  );
}
