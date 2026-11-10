'use client';
import { IUserSub } from '@/services/subscriptions/interfaces';
import useSubStore from '@/shared/store/subscriptions/useSubStore';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import { Button } from '../button';
import { Icon } from '../icon';

export const PremiumCard = () => {
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [notFound, setFound] = React.useState<boolean>(true);
  const [sub, setSub] = React.useState<IUserSub>();
  const getUserSub = useSubStore((state) => state.getUserSub);
  const t = useTranslations('IndexPage');
  const locale = useLocale();
  const calculateDaysLeft = (endDate: Date): number => {
    const today = new Date();
    const diffTime = endDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const calculateProgress = (startDate: Date, endDate: Date): number => {
    const totalDuration = endDate.getTime() - startDate.getTime();
    const elapsedTime = new Date().getTime() - startDate.getTime();
    return Math.min((elapsedTime / totalDuration) * 100, 100);
  };

  const radius = 16;
  const circumference = 2 * Math.PI * radius;

  const getStrokeColor = (progress: number) => {
    if (progress <= 50) return '#21BE79';
    if (progress <= 75) return '#F6A644';
    return '#E54545';
  };

  const formatDate = (date: Date) => {
    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const year = date.getUTCFullYear();
    return `${day}.${month}.${year}`;
  };

  React.useEffect(() => {
    getUserSub()
      .then((res) => {
        setSub(res);
        if (res?.is_active === false) {
          setIsLoading(false);
          setFound(true);
        } else if (res?.is_active === true) {
          setIsLoading(false);
          setFound(false);
        }
      })
      // No subscription (or the request failed): keep the "get premium" card.
      .catch(() => setIsLoading(false));
  }, [getUserSub]);

  const start = sub?.start_date ? new Date(sub.start_date) : null;
  const end = sub?.end_date ? new Date(sub.end_date) : null;
  const daysLeft = end ? calculateDaysLeft(end) : 0;
  const progress = start && end ? calculateProgress(start, end) : 0;
  const strokeColor = getStrokeColor(progress);
  const offset = circumference - (progress / 100) * circumference;

  return (
    <>
      {!notFound ? (
        <>
          {isLoading ? (
            <div className="flex w-full min-h-[120px] lg:min-h-[200px] flex-col bg-gray-100 animate-pulse gap-3 p-5 rounded-2xl"></div>
          ) : (
            <div className="flex w-full flex-col bg-white gap-3 p-5 rounded-2xl">
              <div className="border-b pb-2 flex items-center w-full justify-between">
                <div className="flex gap-2 items-center">
                  <Icon type="pre-star" className="" />
                </div>
                <div className="flex text-[12px] xl:text-[10px] 2xl:text-[12px] items-center gap-1">
                  <span>{end ? formatDate(end) : 'N/A'}</span> -{' '}
                  <span>{start ? formatDate(start) : 'N/A'}</span>
                </div>
              </div>
              <div className="flex items-center w-full">
                <div className="relative w-[80px] h-[80px] lg:w-[110px] lg:h-[110px] mt-4 flex items-center justify-center">
                  <svg
                    className="absolute w-full h-full -rotate-90"
                    viewBox="0 0 36 36"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <circle
                      cx="18"
                      cy="18"
                      r="16"
                      fill="none"
                      stroke="#e3e3e3"
                      strokeWidth="2"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="16"
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth="2"
                      strokeDasharray={circumference}
                      strokeDashoffset={offset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute top-1/2 left-1/2 transform -translate-y-1/2 -translate-x-1/2">
                    <span className={`text-center text-sm font-bold`}>
                      {Math.round(progress)}%
                    </span>
                  </div>
                </div>
                <p style={{ color: strokeColor }} className="ml-5 text-[22px]">
                  {daysLeft} {t('DaysLeft')}
                </p>
              </div>
            </div>
          )}
        </>
      ) : (
        <div>
          {isLoading ? (
            <div className="flex w-full min-h-[70px] lg:min-h-[70px] flex-col bg-gray-100 animate-pulse gap-3 p-5 rounded-2xl"></div>
          ) : (
            <Link
              href={`/${locale}/premium`}
              className="w-full flex items-center justify-between bg-white rounded-2xl"
            >
              <Image
                src="/Group 8.svg"
                alt="group"
                className="w-[40px] h-[60px]"
                width={80}
                height={80}
              />
              <Button
                title={t('GetPremium')}
                className="!text-black font-semibold"
                icon={<Icon type="pre-star" className="" />}
              />
              <Image
                src="/Group 9.svg"
                alt="group"
                className="w-[40px] h-[60px]"
                width={80}
                height={80}
              />
            </Link>
          )}
        </div>
      )}
    </>
  );
};
