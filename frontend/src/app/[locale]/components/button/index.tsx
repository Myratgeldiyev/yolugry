'use client';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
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

// Accessible names for icon-only buttons, derived from the icon.
const ICON_LABELS: Record<string, string> = {
  close: 'close',
  'narrow-right': 'back',
  change: 'swapCities',
  menu: 'menu',
  filtering: 'filter',
  'check-fill': 'toggle',
  square: 'toggle',
};

const iconLabelKey = (icon?: React.JSX.Element): string | undefined => {
  const props = (icon?.props ?? {}) as { type?: string; className?: string };
  if (!props.type) return undefined;
  if (props.type === 'arrow-right') {
    return String(props.className ?? '').includes('rotate-180')
      ? 'previous'
      : 'next';
  }
  return ICON_LABELS[props.type];
};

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
  const ui = useTranslations('UI');
  const labelKey = !title ? iconLabelKey(icon) : undefined;
  return (
    <button
      disabled={disabled}
      type={type}
      aria-label={labelKey ? ui(labelKey) : undefined}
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
