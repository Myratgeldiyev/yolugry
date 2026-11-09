'use client';
import { Icon } from '@/app/[locale]/components/icon';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

export const ChooseRole = () => {
  const [isFocusDriver, setIsFocusDriver] = React.useState<boolean>(false);
  const t = useTranslations('IndexPage');
  const locale = useLocale();
  return (
    <div className="w-full max-w-[400px]  lg:justify-center lg:max-w-full self-center items-center h-[calc(100vh-15vh)] lg:h-[100vh] flex   gap-2 flex-col lg:flex-row justify-between">
      <Link
        href={`/${locale}/add-driver-trip`}
        className="w-full h-[45%] relative rounded-3xl lg:bg-white cursor-pointer  md:p-12 flex flex-col gap-1 items-center justify-center"
        onMouseEnter={() => setIsFocusDriver(true)}
        onMouseLeave={() => setIsFocusDriver(false)}
      >
        <Image
          src="/trip-driver.svg"
          alt="trip-driver"
          width={200}
          height={200}
          className="md:w-[90%] sm:w-[80%] w-full"
        />
        <h1
          className={clsx('text-[20px] font-semibold', {
            'text-[--orange-50]': isFocusDriver,
          })}
        >
          {t('IAmADriver')}
        </h1>
        <p className={clsx('text-[16px] text-[--gray-150]')}>
          {t('IHaveAvailableSeats')}
        </p>
        <Icon
          type="arrow-right"
          className="w-8 h-8 absolute right-0 md:right-[60px]"
          color="#000"
        />
      </Link>
      <span className="bg-[#e3e3e3] lg:hidden mx-auto h-[4px] w-[90%] lg:w-0"></span>
      <div className="w-full h-[45%] rounded-3xl lg:bg-white  md:p-12 flex flex-col gap-1 items-center justify-center">
        <Image
          src="/trip-client.svg"
          alt="trip-client"
          width={200}
          height={200}
          className="md:w-[90%] sm:w-[80%] w-full"
        />
        <h1 className="text-[20px] font-semibold">{t('IAmAPassenger')}</h1>
        <p className="text-[16px] text-[--gray-150]">{t('ComingSoon')}</p>
      </div>
    </div>
  );
};
