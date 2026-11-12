'use client';
import { UserBadges } from '@/shared/ui/user-badges';
import { API_V1 } from '@/shared/config/env';

import { Icon } from '@/app/[locale]/components/icon';
import { getUser } from '@/services/user/api';
import { IUserProfile } from '@/services/user/interfaces';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React from 'react';
import useSWR from 'swr';
import { Comments } from '../../comments';

const fetcher = () => getUser();

const CACHE_TIME = 3600 * 1000;

export const User = () => {
  const t = useTranslations('IndexPage');
  const { back } = useRouter();
  const h = useTranslations('Header');

  const {
    data: user,
    error,
    mutate,
  } = useSWR<IUserProfile>(`${API_V1}/user`, fetcher, {
    refreshInterval: CACHE_TIME,
    revalidateOnFocus: true,
  });

  const [isOpen, setIsOpen] = React.useState<boolean>(false);

  const calculateAge = (birth: string) => {
    const today = new Date();
    const birthDate = new Date(birth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();

    if (
      monthDifference < 0 ||
      (monthDifference === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age;
  };

  const age = user?.birth_date ? calculateAge(user.birth_date) : null;
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const formattedDate = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);

    return formattedDate.replace(/\//g, '.');
  };
  return (
    <div className="w-full flex fixed left-0 lg:static top-0 h-[calc(100vh)] lg:h-full flex-col gap-3 bg-white lg:rounded-3xl py-5 px-3 lg:px-7">
      <div className="w-full border-b pb-5 border-[--gray-50]">
        <div className="flex items-center w-full ">
          <button
            className="w-full lg:hidden  justify-between flex items-center gap-1"
            onClick={() => back()}
          >
            <Icon type="back-arrow" />
            <p className="text-[18px] font-medium">{h('Profile')}</p>
            <span className="w-[18px]"></span>
          </button>
        </div>
        <div className="flex w-full mt-3 items-center gap-x-6 lg:mt-0">
          {!user ? (
            <BaseSkeleton className="w-[80px] h-[80px] md:w-[100px] md:h-[100px] !rounded-full border" />
          ) : (
            <Image
              src={user?.avatar || '/user-avatar.svg'}
              alt={user?.first_name || ''}
              width={80}
              height={80}
              className="w-[80px] h-[80px] md:w-[100px] md:h-[100px] rounded-full border"
              key={user?.avatar || '/user-avatar.svg'}
            />
          )}
          <div className="flex flex-col">
            {!user ? (
              <BaseSkeleton className="w-[120px] !h-8 mb-2" />
            ) : (
              <h3 className="text-[26px] flex items-center gap-2 font-semibold">
                {user?.first_name}
                <UserBadges
                  verified={user?.verified}
                  premium={user?.is_premium}
                />
              </h3>
            )}
            {!user ? (
              <BaseSkeleton className="w-[70px] !h-4" />
            ) : (
              <p className="">
                {t('Age')} {age}
              </p>
            )}
            {!user ? (
              <BaseSkeleton className="w-[200px] !h-4 mt-2" />
            ) : (
              <p className="text-[#A0A0A2] text-[18px]">
                {t('Registered')}:{formatDate(user.created_at)}
              </p>
            )}
          </div>
        </div>
        {!user ? (
          <div className="w-full flex items-center gap-x-3 justify-between mt-5">
            <div className="flex flex-col items-center w-[45%] gap-2">
              <BaseSkeleton className="w-8 !h-8" />
              <BaseSkeleton className="w-9 !h-9" />
              <BaseSkeleton className="w-[110px] !h-7" />
            </div>
            <div className="flex flex-col items-center w-[45%] gap-2">
              <BaseSkeleton className="w-8 !h-8" />
              <BaseSkeleton className="w-9 !h-9" />
              <BaseSkeleton className="w-[110px] !h-7" />
            </div>
          </div>
        ) : (
          <div className="w-full flex items-center gap-x-3 justify-between mt-5">
            <div className="flex flex-col items-center w-[45%]">
              <Icon type="car" color="" className="w-7 h-7" />
              <span className="text-[28px] font-semibold">
                {user?.completed_trips_as_driver}
              </span>
              <p className="text-[#7C7C7C]">{t('WasDriver')}</p>
            </div>
            <div className="flex flex-col items-center w-[45%]">
              <Icon type="users" color="" className="w-8 h-8" />
              <span className="text-[28px] font-semibold">
                {user?.completed_trips_as_passenger}
              </span>
              <p className="text-[#7C7C7C]">{t('WasPassenger')}</p>
            </div>
          </div>
        )}
      </div>
      <div className="w-full mt-5">
        <div className="flex flex-col gap-y-3">
          {!user ? (
            <>
              <BaseSkeleton className="w-[200px] !h-6" />
              <BaseSkeleton className="w-[300px] !h-6" />
              <BaseSkeleton className="w-full min-h-[300px] mt-10" />
            </>
          ) : (
            <>
              <h1 className="text-[26px] font-semibold">{t('Rating')}</h1>
              <div className="flex gap-x-2 items-center">
                <Icon type="star-fill" color="#FFBF3C" className="w-6 h-6" />
                <div className="flex text-[22px] gap-1 text-[--gray-150]">
                  <span className="font-bold text-black">
                    {user.rating?.toFixed(1) ?? '–'}{' '}
                  </span>{' '}
                  {t('fr')} 5.0
                  {user.rating_count > 0 && (
                    <span className="text-[16px]">({user.rating_count})</span>
                  )}
                </div>
              </div>
            </>
          )}
          {!user ? (
            <BaseSkeleton className="w-full h-full" />
          ) : (
            <>
              {isOpen ? (
                <div className="w-full flex flex-col items-center justify-center">
                  <div className="w-[70%]">
                    <Image
                      src="/not_rate.svg"
                      alt="empty"
                      width={80}
                      height={80}
                      className="w-full"
                    />
                  </div>
                  <h4 className="text-[18px] lg:text-[22px] w-[70%] lg:w-[50%] font-semibold text-center">
                    {t('NoReviewsYet')}
                  </h4>
                </div>
              ) : (
                <Comments setOpen={setIsOpen} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
