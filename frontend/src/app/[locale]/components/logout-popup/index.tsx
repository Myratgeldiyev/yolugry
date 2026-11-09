import {
  removeAccessToken,
  removeRefreshToken,
} from '@/shared/lib/cookies/token';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React from 'react';
import { Button } from '../button';
import { Icon } from '../icon';
interface P {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}
export const LogOutPopup = ({ isOpen, setIsOpen }: P) => {
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const locale = useLocale();
  const t = useTranslations('LogOut');
  const router = useRouter();
  const handleLogOut = () => {
    setIsLoading(true);
    removeAccessToken();
    removeRefreshToken();
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('information');

    router.refresh();
    const redirectPath = window.innerWidth < 1024 ? `/${locale}/register` : '/';
    router.replace(redirectPath);
  };

  return (
    <section className="fixed transition-all duration-200 ease-in-out  bg-black/25 bg-opacity-25  inset-0 left-0  w-full z-30 items-center justify-center px-7 flex flex-col h-screen ">
      <div className="bg-white w-full max-w-[400px] p-4 gap-2 rounded-2xl items-center justify-center shadow-xl flex flex-col">
        <Icon type="warning-logout" />
        <h3 className="text-[20px] font-semibold text-center">
          {t('Do you want to logout?')}
        </h3>
        <p className="text-[#868C98] text-center">
          {t('Are you sure that you want to log out?')}
        </p>
        <div className="flex flex-col w-full gap-2 mt-6">
          <Button
            title={t('Log out')}
            className="bg-[#E54545] w-full h-[55px] !rounded-lg !text-white"
            onClick={handleLogOut}
            isLoading={isLoading}
          />
          <Button
            title={t('Cancel')}
            className="bg-white border !border-[--black-100] w-full h-[55px] !rounded-lg !text-[--black-100]"
            onClick={() => setIsOpen(false)}
          />
        </div>
      </div>
    </section>
  );
};
