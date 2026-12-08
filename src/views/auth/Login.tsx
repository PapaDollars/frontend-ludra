'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn, getSession } from 'next-auth/react';
import { setTokens } from '@/lib/api';
import LoginForm from './components/LoginForm';
import GoogleSignIn from './components/GoogleSignIn';
import URL from '@/utilis/url/url_front';
import { useSafeSession } from '@/hooks/useSafeSession';
import { useTranslation } from 'react-i18next';
import { tr } from '@/language/i18n';

export default function LoginPage() {
  const { t } = useTranslation();
  const { data: session, status } = useSafeSession();
  const router = useRouter();
  const [notice, setNotice] = useState<string | null>(null);
  const [redirectParam, setRedirectParam] = useState<string | null>(null);

  // Lu après montage : évite une frontière Suspense pour useSearchParams.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setNotice(params.get('message'));
    setRedirectParam(params.get('redirect'));
  }, []);
  // Messages connus passés par clé (ex. ?message=registered), sinon texte tel quel
  const NOTICES: Record<string, string> = { registered: 'auth.registeredNotice', expired: 'auth.sessionExpiredNotice', disabled: 'auth.disabledNotice' };
  const noticeText = notice ? (NOTICES[notice] ? t(NOTICES[notice]) : notice) : null;

  useEffect(() => {
    if (status !== 'authenticated') return;
    const role = session?.user?.role;
    // Retour vers la page d'origine (ex. "Enregistrer" sur le feed) — chemins internes uniquement.
    const redirect = new URLSearchParams(window.location.search).get('redirect');
    if (redirect && redirect.startsWith('/') && !redirect.startsWith('//') && !redirect.startsWith('/auth')) {
      router.replace(redirect);
    } else if (role === 'admin') {
      router.replace(URL.admin.dashboard);
    } else if (role === 'landlord') {
      router.replace(URL.v2.account);
    } else {
      router.replace(URL.v2.feed);
    }
  // status suffit — session est recréé à chaque poll NextAuth et causerait une boucle
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handleSuccess = async (credentials: { emailOrPhone: string; password: string }) => {
    const result = await signIn('credentials', {
      emailOrPhone: credentials.emailOrPhone,
      password: credentials.password,
      redirect: false,
    });

    if (result?.error) {
      if (result.error.startsWith('ACCOUNT_DISABLED:')) {
        throw new Error(result.error.replace('ACCOUNT_DISABLED:', ''));
      }
      if (result.error === 'SERVER_UNAVAILABLE') {
        throw new Error(tr('auth.serverUnavailable'));
      }
      if (result.error === 'GOOGLE_ACCOUNT') {
        throw new Error(tr('auth.google.accountWithoutPassword'));
      }
      throw new Error(tr('auth.validation.invalid_credentials'));
    }

    // Stocker les tokens dans localStorage pour que api.ts puisse les utiliser
    const freshSession = await getSession() as any;
    if (freshSession?.accessToken) {
      setTokens(freshSession.accessToken, freshSession.refreshToken || '');
    }
  };

  if (status === 'loading') {
    return (
      <p className="text-sm text-slate-500">{t('shell.bell.loading')}</p>
    );
  }

  return (
    <LoginForm onSuccess={handleSuccess} notice={noticeText} before={<GoogleSignIn redirectTo={redirectParam} />} />
  );
}