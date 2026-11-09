'use client';
import { Icon } from '@/app/[locale]/components/icon';
import { getAccessToken } from '@/shared/lib/cookies/token';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React from 'react';
interface P {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}
export const MobItems = ({ setIsOpen, isOpen }: P) => {
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path;
  const locale = useLocale();
  const localepath = (path: string) => `/${locale}${path}`;
  const t = useTranslations('IndexPage');
  const h = useTranslations('Header');
  const [isRegistered, setIsRegistered] = React.useState<boolean>(false);
  const accessToken = getAccessToken();
  const router = useRouter();

  // check if is register

  React.useEffect(() => {
    if (accessToken) {
      setIsRegistered(true);
    } else {
      setIsRegistered(false);
      const redirectPath =
        window.innerWidth < 1024 ? `/${locale}/register` : '/';
      router.replace(redirectPath);
    }
  }, [accessToken, setIsRegistered, locale, router]);

  React.useEffect(() => {
    if (!accessToken) {
      localStorage.setItem('isRegistred', 'false');
    } else {
      localStorage.setItem('isRegistred', 'true');
    }
  }, [accessToken]);
  return (
    <div className="flex md:hidden px-3 fixed bottom-0 gap-y-6 bg-white xlg:gap-x-8 items-start xlg:items-center w-full">
      <div className="flex w-full items-center  justify-between lg:ml-20">
        <Link
          href={localepath(`/`)}
          className={clsx(
            'flex flex-col w-[15%] gap-y-1 lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl',
            isActive(`/${locale}`) ? 'text-[--orange-50]' : '',
          )}
        >
          <Icon
            type="search"
            color={isActive(`/${locale}`) ? '#f6a643' : '#8E9AA7'}
            className="!h-[22px]"
          />
          <div
            className={clsx(
              'text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold',
              isActive(`/${locale}`) ? 'text-[--orange-50]' : 'text-[#8E9AA7]',
            )}
          >
            {h('Search')}
          </div>
        </Link>

        <Link
          href={localepath('/user/trips')}
          className={clsx(
            'flex flex-col w-[15%] gap-y-1 lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl',
            isActive(localepath('/user/trips')) ? ' text-[--orange-50]' : '',
          )}
        >
          <Icon
            type="wayto"
            color={isActive(localepath('/user/trips')) ? '#f6a643' : '#8E9AA7'}
            className="!h-[22px]"
          />
          <div
            className={clsx(
              'text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold',
              isActive(localepath('/user/trips'))
                ? 'text-[--orange-50]'
                : 'text-[#8E9AA7]',
            )}
          >
            {h('Trips')}
          </div>
        </Link>

        <Link
          href={localepath('/add-trip')}
          className={clsx(
            'flex flex-col w-[15%] gap-y-1 lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl',
            isActive(localepath('/add-trip')) ? 'text-[--orange-50]' : '',
          )}
        >
          <Icon
            type="add circle"
            color={isActive(localepath('/add-trip')) ? '#f6a643' : '#8E9AA7'}
            className="!h-[22px]"
          />
          <div
            className={clsx(
              'text-[12px] lg:text-[16px] transition-all overflow-hidden duration-150 cursor-pointer font-semibold',
              isActive(localepath('/add-trip'))
                ? 'text-[--orange-50]'
                : 'text-[#8E9AA7]',
            )}
          >
            {h('Create')}
          </div>
        </Link>

        <Link
          href={localepath('/messages')}
          className={clsx(
            'flex flex-col w-[15%] gap-y-1 lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl',
            isActive(localepath('/messages')) ? 'text-[--orange-50]' : '',
          )}
        >
          <Icon
            type="message"
            color={isActive(localepath('/messages')) ? '#f6a643' : '#8E9AA7'}
            className="!h-[22px]"
          />
          <div
            className={clsx(
              'text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold',
              isActive(localepath('/messages'))
                ? 'text-[--orange-50]'
                : 'text-[#8E9AA7]',
            )}
          >
            {h('Messages')}
          </div>
        </Link>

        <Link
          href={localepath('/parameter')}
          className={clsx(
            'flex flex-col w-[15%] gap-y-1 lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl',
            isActive(localepath('/parameter')) ? 'text-[--orange-50]' : '',
          )}
        >
          <Icon
            type="user"
            color={isActive(localepath('/parameter')) ? '#f6a643' : '#8E9AA7'}
            className="!h-[22px]"
          />
          <div
            className={clsx(
              'text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold',
              isActive(localepath('/parameter'))
                ? 'text-[--orange-50]'
                : 'text-[#8E9AA7]',
            )}
          >
            {h('Profile')}
          </div>
        </Link>
      </div>
    </div>
  );
};
