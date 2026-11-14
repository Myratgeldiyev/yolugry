'use client';
import { Button } from '@/app/[locale]/components/button';
import {
  AuthError,
  login,
  loginAsDemo,
  loginWithGoogle,
  register as registerUser,
} from '@/services/auth/api';
import { AuthTokens } from '@/services/auth/interfaces';
import { saveSession } from '@/shared/lib/auth/session';
import { DEMO_MODE, GOOGLE_CLIENT_ID } from '@/shared/config/env';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import React, { Suspense } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import {
  AuthCard,
  EMAIL_PATTERN,
  FormError,
  TextField,
} from './components/auth-ui';
import { FillInformation } from './components/filInformation';
import { GoogleButton } from './components/google-button';

type Mode = 'login' | 'signup';

interface Fields {
  email: string;
  password: string;
  firstName: string;
}

function AuthPage() {
  const t = useTranslations('Auth');
  const locale = useLocale();
  const searchParams = useSearchParams();
  const [mode, setMode] = React.useState<Mode>(
    searchParams.get('mode') === 'signup' ? 'signup' : 'login',
  );
  const [needsProfile, setNeedsProfile] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Fields>();

  const finish = (tokens: AuthTokens) => {
    saveSession(tokens);
    if (tokens.is_new_user) {
      setNeedsProfile(true);
    } else {
      // Full reload so the header and other widgets re-read the session.
      window.location.replace(new URL(`/${locale}`, window.location.origin));
    }
  };

  const fail = (err: unknown) =>
    setError(
      err instanceof AuthError && err.status ? err.message : t('networkError'),
    );

  const onSubmit: SubmitHandler<Fields> = async ({
    email,
    password,
    firstName,
  }) => {
    setError(null);
    try {
      finish(
        mode === 'login'
          ? await login(email, password, locale)
          : await registerUser(email, password, firstName, locale),
      );
    } catch (err) {
      fail(err);
    }
  };

  const onGoogle = async (idToken: string) => {
    setError(null);
    try {
      finish(await loginWithGoogle(idToken, locale));
    } catch (err) {
      fail(err);
    }
  };

  const [demoLoading, setDemoLoading] = React.useState<string | null>(null);
  const onDemo = async (role: 'driver' | 'passenger') => {
    setError(null);
    setDemoLoading(role);
    try {
      finish(await loginAsDemo(role, locale));
    } catch (err) {
      fail(err);
      setDemoLoading(null);
    }
  };

  const switchMode = () => {
    setError(null);
    setMode(mode === 'login' ? 'signup' : 'login');
  };

  if (needsProfile) return <FillInformation />;

  return (
    <AuthCard
      title={mode === 'login' ? t('login') : t('signup')}
      subtitle={mode === 'login' ? t('loginSubtitle') : t('signupSubtitle')}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {mode === 'signup' && (
          <TextField
            id="firstName"
            label={t('firstName')}
            autoComplete="given-name"
            error={errors.firstName && t('required')}
            {...register('firstName', { required: mode === 'signup' })}
          />
        )}
        <TextField
          id="email"
          type="email"
          label={t('email')}
          autoComplete="email"
          inputMode="email"
          error={
            errors.email &&
            (errors.email.type === 'pattern'
              ? t('invalidEmail')
              : t('required'))
          }
          {...register('email', { required: true, pattern: EMAIL_PATTERN })}
        />
        <TextField
          id="password"
          type="password"
          label={t('password')}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          hint={mode === 'signup' ? t('passwordHint') : undefined}
          error={errors.password && t('required')}
          {...register('password', { required: true })}
        />

        {mode === 'login' && (
          <Link
            href={`/${locale}/forgot-password`}
            className="text-[14px] text-[#406CD2] self-end mt-2 inline-block w-full text-right"
          >
            {t('forgotPassword')}
          </Link>
        )}

        <FormError message={error} />

        <Button
          type="submit"
          title={mode === 'login' ? t('login') : t('signup')}
          isLoading={isSubmitting}
          disabled={isSubmitting}
          className="w-full text-[18px] h-[48px] rounded-lg! bg-(--black-100) border-none mt-6 hover:brightness-75 transition-all duration-200"
        />
      </form>

      {GOOGLE_CLIENT_ID && (
        <div className="flex items-center gap-3 my-5 text-gray-400 text-[14px]">
          <span className="h-px flex-1 bg-gray-200" />
          {t('or')}
          <span className="h-px flex-1 bg-gray-200" />
        </div>
      )}
      <GoogleButton onCredential={onGoogle} locale={locale} />

      {DEMO_MODE && (
        <div className="mt-6 rounded-2xl bg-[#FFF6EA] p-4">
          <p className="text-center text-[14px] text-gray-700 mb-3">
            {t('tryDemo')}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(['driver', 'passenger'] as const).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => onDemo(role)}
                disabled={!!demoLoading}
                className="h-[44px] rounded-xl border border-[#F6A643] bg-white text-[14px] font-semibold hover:bg-[#F6A643] hover:text-white transition-colors disabled:opacity-60"
              >
                {demoLoading === role
                  ? '…'
                  : role === 'driver'
                    ? t('demoDriver')
                    : t('demoPassenger')}
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="text-center text-[14px] text-gray-600 mt-6">
        {mode === 'login' ? t('noAccount') : t('haveAccount')}{' '}
        <button
          type="button"
          onClick={switchMode}
          className="text-[#406CD2] font-semibold"
        >
          {mode === 'login' ? t('signup') : t('login')}
        </button>
      </p>
    </AuthCard>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <AuthPage />
    </Suspense>
  );
}
