'use client';
import { LogOutPopup } from '@/app/[locale]/components/logout-popup';
import { PremiumCard } from '@/app/[locale]/components/premium-card';
import { getAccessToken } from '@/shared/lib/cookies/token';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import React from 'react';
import { ChangeLanguage } from './change-language';
import { EditAgain } from './edit';
import { Help } from './help';
import { ProfileHeader } from './profile-header';
import { Support } from './support';

export const Parameter = () => {
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [isOpenLanguage, setIsOpenLanguage] = React.useState<boolean>(false);
  const [isLogout, setIsLogout] = React.useState<boolean>(false);
  const [isRegistered, setIsRegistered] = React.useState<boolean>(false);
  const [isWide, setIsWide] = React.useState<boolean>(false);
  const locale = useLocale();
  const t = useTranslations('IndexPage');

  const accessToken = getAccessToken();

  React.useEffect(() => {
    if (accessToken) {
      setIsRegistered(true);
    }
  }, [accessToken]);
  return (
    <div
      className={`w-full flex flex-col h-full pb-20 overflow-y-scroll gap-3 ${
        isWide ? 'hidden' : ''
      }`}
    >
      <ProfileHeader />

      <PremiumCard />
      <EditAgain />
      <Help />
      <Support />
      <div className="flex flex-col w-full  bg-white rounded-xl p-2">
        <h1 className="text-[18px] font-semibold px-2">Settings</h1>

        <ChangeLanguage isOpen={isOpenLanguage} setIsOpen={setIsOpenLanguage} />
      </div>
      <div
        className={clsx(
          'flex w-full   justify-between bg-white lg:flex-row gap-x-4 cursor-pointer  py-3 px-3 rounded-xl',
        )}
        onClick={() => setIsLogout(true)}
      >
        <div
          className={clsx(
            'text-[16px] transition-all duration-150 cursor-pointer text-red-600',
          )}
        >
          {t('Logout')}
        </div>
      </div>

      {isLogout && <LogOutPopup setIsOpen={setIsLogout} isOpen={isLogout} />}
    </div>
  );
};
