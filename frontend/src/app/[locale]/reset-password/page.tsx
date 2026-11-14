'use client';
import { Button } from '@/app/[locale]/components/button';
import { AuthError, confirmPasswordReset } from '@/services/auth/api';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import React, { Suspense } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import {
  AuthCard,
  FormError,
  FormSuccess,
  TextField,
} from '../register/components/auth-ui';

function ResetPassword() {
  const t = useTranslations('Auth');
  const locale = useLocale();
  const params = useSearchParams();
  const uid = params.get('uid') ?? '';
  const token = params.get('token') ?? '';
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ password: string }>();

  const onSubmit: SubmitHandler<{ password: string }> = async ({
    password,
  }) => {
    setError(null);
    try {
      await confirmPasswordReset(uid, token, password, locale);
      setDone(true);
    } catch (err) {
      setError(
        err instanceof AuthError && err.status
          ? err.message
          : t('networkError'),
      );
    }
  };

  return (
    <AuthCard title={t('resetTitle')}>
      {!uid || !token ? (
        <FormError message={t('invalidLink')} />
      ) : done ? (
        <FormSuccess message={t('resetDone')} />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <TextField
            id="password"
            type="password"
            label={t('newPassword')}
            autoComplete="new-password"
            hint={t('passwordHint')}
            error={errors.password && t('required')}
            {...register('password', { required: true })}
          />
          <FormError message={error} />
          <Button
            type="submit"
            title={t('savePassword')}
            isLoading={isSubmitting}
            disabled={isSubmitting}
            className="w-full text-[18px] h-[48px] rounded-lg! bg-(--black-100) border-none mt-6 hover:brightness-75 transition-all duration-200"
          />
        </form>
      )}
      <Link
        href={`/${locale}/register`}
        className="text-center text-[14px] text-[#406CD2] mt-6"
      >
        {t('backToLogin')}
      </Link>
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPassword />
    </Suspense>
  );
}
