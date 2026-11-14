'use client';
import { Button } from '@/app/[locale]/components/button';
import { AuthError, requestPasswordReset } from '@/services/auth/api';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import React from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import {
  AuthCard,
  EMAIL_PATTERN,
  FormError,
  FormSuccess,
  TextField,
} from '../register/components/auth-ui';

export default function ForgotPasswordPage() {
  const t = useTranslations('Auth');
  const locale = useLocale();
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>();

  const onSubmit: SubmitHandler<{ email: string }> = async ({ email }) => {
    setError(null);
    try {
      await requestPasswordReset(email, locale);
      setSent(true);
    } catch (err) {
      setError(
        err instanceof AuthError && err.status
          ? err.message
          : t('networkError'),
      );
    }
  };

  return (
    <AuthCard title={t('forgotTitle')} subtitle={t('forgotSubtitle')}>
      {sent ? (
        <FormSuccess message={t('linkSent')} />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <TextField
            id="email"
            type="email"
            label={t('email')}
            autoComplete="email"
            error={
              errors.email &&
              (errors.email.type === 'pattern'
                ? t('invalidEmail')
                : t('required'))
            }
            {...register('email', { required: true, pattern: EMAIL_PATTERN })}
          />
          <FormError message={error} />
          <Button
            type="submit"
            title={t('sendLink')}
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
