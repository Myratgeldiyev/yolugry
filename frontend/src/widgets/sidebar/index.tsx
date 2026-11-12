'use client';
import { Icon } from '@/app/[locale]/components/icon';
import { LogOutPopup } from '@/app/[locale]/components/logout-popup';
import { PremiumCard } from '@/app/[locale]/components/premium-card';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React from 'react';

export const Sidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations('IndexPage');
  const h = useTranslations('Header');

  const locale = useLocale();
  const localepath = (path: string) => `/${locale}${path}`;
  const [isOpenlogOut, setisOpenlogout] = React.useState<boolean>(false);

  const handleLogOut = () => {
    setisOpenlogout(true);
    setTimeout(() => {
      router.refresh();
    }, 100);
  };

  const isActive = (path: string) => pathname === path;

  return (
    <form className="lg:flex flex-col gap-5 hidden w-[25%] ">
      <div className="max-h-[450px] w-full items-center gap-y-3 flex flex-col bg-white py-3 px-4 rounded-3xl ">
        <Link
          href={localepath('/user/profile')}
          className={clsx(
            'flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl',
            isActive(localepath('/user/profile')) ? 'text-[--orange-50]' : '',
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type={
                isActive(localepath('/user/profile'))
                  ? 'sidebar-profile-act'
                  : 'sidebar-profile'
              }
              color={isActive(localepath('/user/profile')) ? '#f6a643' : '#000'}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              'text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold',
              isActive(localepath('/user/profile'))
                ? 'text-[--orange-50]'
                : 'text-black',
            )}
          >
            {h('Profile')}
          </div>
        </Link>
        <Link
          href={localepath('/user/edit')}
          className={clsx(
            'flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl',
            isActive(localepath('/user/edit')) ? 'text-[--orange-50]' : '',
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type={
                isActive(localepath('/user/edit'))
                  ? 'sidebar-edit-act'
                  : 'sidebar-edit'
              }
              color={isActive(localepath('/user/edit')) ? '#f6a643' : '#000'}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              'text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold',
              isActive(localepath('/user/edit'))
                ? 'text-[--orange-50]'
                : 'text-black',
            )}
          >
            {t('EditProfile')}
          </div>
        </Link>
        <Link
          href={localepath('/user/driver-license')}
          className={clsx(
            'flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl',
            isActive(localepath('/user/driver-license'))
              ? 'text-[--orange-50]'
              : '',
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="driver-license"
              color={
                isActive(localepath('/user/driver-license'))
                  ? '#f6a643'
                  : '#000'
              }
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              'text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold',
              isActive(localepath('/user/driver-license'))
                ? 'text-[--orange-50]'
                : 'text-black',
            )}
          >
            {t('DriverLicense')}
          </div>
        </Link>
        <Link
          href={localepath('/user/passport')}
          className={clsx(
            'flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl',
            isActive(localepath('/user/passport')) ? 'text-[--orange-50]' : '',
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="passport"
              color={
                isActive(localepath('/user/passport')) ? '#f6a643' : '#000'
              }
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              'text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold',
              isActive(localepath('/user/passport'))
                ? 'text-[--orange-50]'
                : 'text-black',
            )}
          >
            {t('Passport')}
          </div>
        </Link>
        <Link
          href={localepath('/user/car')}
          className={clsx(
            'flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl',
            isActive(localepath('/user/car')) ? 'text-[--orange-50]' : '',
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type={
                isActive(localepath('/user/car')) ? 'sidebar-car-act' : 'car'
              }
              color={isActive(localepath('/user/car')) ? '#f6a643' : '#000'}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              'text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold',
              isActive(localepath('/user/car'))
                ? 'text-[--orange-50]'
                : 'text-black',
            )}
          >
            {t('Car')}
          </div>
        </Link>
        <Link
          href={localepath('/user/trips')}
          className={clsx(
            'flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl',
            isActive(localepath('/user/trips')) ||
              isActive(localepath('/add-driver-trip'))
              ? 'text-[--orange-50]'
              : '',
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type={
                isActive(localepath('/user/trips'))
                  ? 'sidebar-loc-act'
                  : 'sidebar-loc'
              }
              color={
                isActive(localepath('/user/trips')) ||
                isActive(localepath('/add-driver-trip'))
                  ? '#f6a643'
                  : '#000'
              }
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              'text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold',
              isActive(localepath('/user/trips')) ||
                isActive(localepath('/add-driver-trip'))
                ? 'text-[--orange-50]'
                : 'text-black',
            )}
          >
            {h('Trips')}
          </div>
        </Link>

        <Link
          href={localepath('/user/notifications')}
          className={clsx(
            'flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl',
            isActive(localepath('/user/notifications'))
              ? 'text-[--orange-50]'
              : '',
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type={
                isActive(localepath('/user/notifications'))
                  ? 'sidebar-not-act'
                  : 'sidebar-not'
              }
              color={
                isActive(localepath('/user/notifications')) ? '#f6a643' : '#000'
              }
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              'text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold',
              isActive(localepath('/user/notifications'))
                ? 'text-[--orange-50]'
                : 'text-black',
            )}
          >
            {t('Notification')}
          </div>
        </Link>

        <div
          className={clsx(
            'flex flex-col w-full lg:flex-row gap-x-4 cursor-pointer items-center py-2 px-3 rounded-xl',
          )}
          onClick={handleLogOut}
        >
          <div className="w-6 h-6">
            <Icon
              type="logout"
              color={isActive('/user/message') ? '#f6a643' : '#000'}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              'text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold',
            )}
          >
            {t('Logout')}
          </div>
        </div>
      </div>

      <PremiumCard />
      {isOpenlogOut && (
        <LogOutPopup isOpen={isOpenlogOut} setIsOpen={setisOpenlogout} />
      )}
    </form>
  );
};
