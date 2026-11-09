'use client';
import clsx from 'clsx';
import React from 'react';
import { Spinner } from '../spinner-loading';

// NOTE: add isLoading in props if you need loading button state

interface Props extends React.HTMLAttributes<HTMLButtonElement> {
  className?: string;
  title?: string;
  icon?: React.JSX.Element;
  isLoading?: boolean;
  loadingColor?: string;
  type?: 'button' | 'submit';
  changeToSuffix?: boolean;
  disabled?: boolean;
}

export const Button: React.FC<Props> = ({
  title,
  className,
  icon,
  isLoading = false,
  loadingColor,
  type = 'button',
  changeToSuffix = false,
  disabled,
  ...props
}) => {
  return (
    <button
      disabled={disabled}
      type={type}
      {...props}
      className={clsx(
        ' px-3 h-[44px] text-[16px] disabled:opacity-50 rounded-2xl text-white font-medium flex items-center justify-center  border-gray-50  ',
        className,
        {
          '!opacity-70': isLoading,
        },
      )}
    >
      {isLoading ? (
        <Spinner />
      ) : (
        <div
          className={clsx('flex items-center', {
            'flex-row-reverse': changeToSuffix,
          })}
        >
          <div>{icon && icon}</div>
          <span
            className={clsx('', {
              'mr-2': changeToSuffix && icon,
              'ml-2': !changeToSuffix && icon,
            })}
          >
            {title}
          </span>
        </div>
      )}
    </button>
  );
};
