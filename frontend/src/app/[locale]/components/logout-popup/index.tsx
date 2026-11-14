import { clearSession } from '@/shared/lib/auth/session';
import { disablePush } from '@/shared/lib/push';
import { useLocale, useTranslations } from 'next-intl';
import React from 'react';
import { Button } from '../button';
import { Icon } from '../icon';
import { Modal } from '@/shared/ui/modal';
interface P {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}
export const LogOutPopup = ({ isOpen, setIsOpen }: P) => {
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const locale = useLocale();
  const t = useTranslations('LogOut');
  const handleLogOut = async () => {
    setIsLoading(true);
    // While the session is still valid: stop pushes for this account here.
    await disablePush().catch(() => {});
    clearSession();
    // Full reload so every widget forgets the old session.
    const path =
      window.innerWidth < 1024 ? `/${locale}/register` : `/${locale}`;
    window.location.replace(new URL(path, window.location.origin));
  };

  return (
    <Modal
      open={isOpen}
      onClose={() => setIsOpen(false)}
      label={t('Do you want to logout?')}
      className="flex flex-col items-center gap-2"
    >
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
          className="bg-[#E54545] w-full h-[55px] rounded-lg! text-white!"
          onClick={handleLogOut}
          isLoading={isLoading}
        />
        <Button
          title={t('Cancel')}
          className="bg-white border border-(--black-100)! w-full h-[55px] rounded-lg! text-(--black-100)!"
          onClick={() => setIsOpen(false)}
        />
      </div>
    </Modal>
  );
};
