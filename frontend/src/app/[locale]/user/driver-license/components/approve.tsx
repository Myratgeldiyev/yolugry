'use client';
import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import { IUserProfile } from '@/services/user/interfaces';
import useUserStore from '@/shared/store/user/userStore';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React from 'react';
interface P {
  status: string;
  reason?: string;
  onRetry: () => void;
}
export const Approve = ({ status, reason, onRetry }: P) => {
  const t = useTranslations('IndexPage');
  const content =
    status === 'verified' || status === 'rejected' ? status : 'pending';

  const renderContent = () => {
    if (content === 'pending') {
      return <Pending />;
    } else if (content === 'verified') {
      return <Verified />;
    } else if (content === 'rejected') {
      return <Rejected reason={reason} onRetry={onRetry} />;
    } else {
      return <Pending />;
    }
  };
  return (
    <div className="flex flex-col w-full lg:min-h-[400px] justify-center items-center bg-white p-4 rounded-3xl">
      {/* side by side */}
      <div className="flex flex-wrap  items-center gap-3 mt-5 w-full">
        <div className="flex items-center gap-2 text-[#525866]">
          <Icon type="check-upload" className="w-7 h-7 ml-1" color="#525866" />
          <p className="text-[18px] flex items-center">
            {t('DriverLicense')}
            <Icon type="new-arrow" className="w-4 h-4 ml-1" color="#525866" />
          </p>
        </div>
        <div className="flex items-center gap-2 text-[#525866]">
          <Icon type="check-upload" className="w-7 h-7 ml-1" color="#525866" />
          <p className="text-[18px] flex items-center">
            {t('Selfie')}
            <Icon type="new-arrow" className="w-4 h-4 ml-1" color="#525866" />
          </p>
        </div>
        <div className="flex items-center gap-2 ml-1 md:ml-0 text-[#525866]">
          <span className="bg-[--black-100] text-white rounded-full px-[9px] pb-[2px] flex items-center justify-center text-center">
            3
          </span>
          <p className="text-[18px] flex items-center">{t('Approve')}</p>
        </div>
      </div>
      {/* Content */}
      <div className="w-full flex flex-col gap-3 mt-8">{renderContent()}</div>
    </div>
  );
};

const Pending = () => {
  const t = useTranslations('IndexPage');

  return (
    <div className="flex flex-col gap-6 w-full items-center justify-center">
      <div>
        <Icon type="pending-driver" />
      </div>
      <p className="text-[##6B6B6B] text-center">{t('WaitForVerification')}</p>
      <Link href="/" className="w-full">
        <Button
          title={t('Home')}
          className="!bg-[--black-100] w-full !rounded-lg h-[55px]"
        />
      </Link>
    </div>
  );
};
const Verified = () => {
  const t = useTranslations('IndexPage');

  return (
    <div className="flex flex-col gap-6 w-full items-center justify-center">
      <div>
        <Icon type="verified-driver" />
      </div>
      <p className="text-[##6B6B6B] text-center">{t('VerificationAllowed')}</p>
      <Link href="/" className="w-full">
        <Button
          title={t('Home')}
          className="!bg-[--black-100] w-full !rounded-lg h-[55px]"
        />
      </Link>
    </div>
  );
};
const Rejected = ({
  reason,
  onRetry,
}: {
  reason?: string;
  onRetry: () => void;
}) => {
  const ui = useTranslations('UI');
  const t = useTranslations('IndexPage');

  return (
    <div className="flex flex-col gap-6 w-full items-center justify-center">
      <div>
        <Icon type="rejected-driver" />
      </div>
      <p className="text-[#6B6B6B] text-center">
        {t('VerificationNotApproved')}
      </p>
      {reason && (
        <p className="w-full rounded-xl bg-red-50 px-4 py-3 text-red-700">
          {reason}
        </p>
      )}
      <Button
        title={ui('tryAgain')}
        className="!bg-[--black-100] w-full !rounded-lg h-[55px]"
        onClick={onRetry}
      />
      <Link href="/" className="w-full">
        <Button
          title={t('Home')}
          className="!border-[--black-100] border !text-[--black-100] w-full !rounded-lg h-[55px]"
        />
      </Link>
    </div>
  );
};
