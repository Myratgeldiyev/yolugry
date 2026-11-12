'use client';
import { Icon } from '@/app/[locale]/components/icon';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';

interface P {
  verified?: boolean;
  premium?: boolean;
  className?: string;
}

/** Small "Verified" (passport checked) and "Premium" marks next to a name. */
export const UserBadges = ({ verified, premium, className }: P) => {
  const t = useTranslations('Badges');
  if (!verified && !premium) return null;
  return (
    <span
      className={clsx('inline-flex items-center gap-1 align-middle', className)}
    >
      {verified && (
        <span
          title={t('VerifiedHint')}
          className="inline-flex items-center gap-0.5 rounded-full bg-[#E8F7F0] px-1.5 py-0.5 text-[11px] font-semibold text-[#1F9D6B]"
        >
          <Icon type="checked" color="#1F9D6B" className="w-3 h-3" />
          {t('Verified')}
        </span>
      )}
      {premium && (
        <span
          title={t('PremiumHint')}
          className="inline-flex items-center gap-0.5 rounded-full bg-[#FFF4E5] px-1.5 py-0.5 text-[11px] font-semibold text-[#B86E00]"
        >
          <Icon type="star-fill" color="#F6A643" className="w-3 h-3" />
          Premium
        </span>
      )}
    </span>
  );
};
