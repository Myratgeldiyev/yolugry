'use client';
import clsx from 'clsx';
import Image from 'next/image';
import React from 'react';
import { Icon } from '../../components/icon';

/** Centered card used by the login, forgot-password and reset-password pages. */
export const AuthCard = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) => (
  <section className="min-h-[calc(100vh-10vh)] w-full flex justify-center items-start lg:items-center px-4 py-24 md:bg-[url('/patternssetka.png')] bg-no-repeat bg-center">
    <div className="w-full max-w-[420px] bg-white rounded-3xl lg:shadow-md lg:border p-1 lg:p-8 flex flex-col">
      <Image
        src="/yollogo.svg"
        alt="Yolugry"
        width={260}
        height={56}
        className="w-[200px] self-center mb-6"
        priority
      />
      <h1 className="text-[24px] font-semibold text-center text-black">
        {title}
      </h1>
      {subtitle && (
        <p className="text-center text-gray-600 mt-2 mb-2">{subtitle}</p>
      )}
      {children}
    </div>
  </section>
);

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
};

export const TextField = React.forwardRef<HTMLInputElement, FieldProps>(
  ({ label, error, hint, id, className, ...props }, ref) => (
    <div className={clsx('flex flex-col w-full mt-4', className)}>
      <label htmlFor={id} className="text-[14px] text-gray-700 mb-1 ml-1">
        {label}
      </label>
      <input
        id={id}
        ref={ref}
        aria-invalid={!!error}
        aria-describedby={error || hint ? `${id}-help` : undefined}
        className={clsx(
          'bg-[#EFEEF3] rounded-2xl h-[48px] px-4 text-[16px] outline-none border-2 border-transparent focus:border-[--black-100] transition-colors',
          { '!border-red-400': error },
        )}
        {...props}
      />
      {(error || hint) && (
        <p
          id={`${id}-help`}
          className={clsx('text-[12px] mt-1 ml-1', {
            'text-red-500': error,
            'text-gray-500': !error,
          })}
        >
          {error || hint}
        </p>
      )}
    </div>
  ),
);
TextField.displayName = 'TextField';

export const FormError = ({ message }: { message: string | null }) =>
  message ? (
    <div
      role="alert"
      className="flex items-center gap-2 text-red-600 bg-red-50 rounded-xl px-3 py-2 text-[14px] mt-4"
    >
      <Icon type="error-warning" color="#DC2626" className="w-4 h-4 shrink-0" />
      {message}
    </div>
  ) : null;

export const FormSuccess = ({ message }: { message: string }) => (
  <div
    role="status"
    className="text-green-800 bg-green-50 rounded-xl px-3 py-3 text-[14px] mt-4 text-center"
  >
    {message}
  </div>
);

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
