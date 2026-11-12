'use client';
import { UserBadges } from '@/shared/ui/user-badges';
import { useStoredValue } from '@/shared/hooks/client-state';

import { Icon } from '@/app/[locale]/components/icon';
import { IShowUser } from '@/services/user/interfaces';
import useUserStore from '@/shared/store/user/userStore';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import React from 'react';

export const ShowDriver = () => {
  const ui = useTranslations('UI');
  const [driver, setDriver] = React.useState<IShowUser>();
  const getUserProfile = useUserStore((state) => state.getUserProfile);
  const searchParams = useSearchParams();
  const id = searchParams.get('id') || '';
  const phone = useStoredValue('currentPassenger');
  const t = useTranslations('IndexPage');
  React.useEffect(() => {
    getUserProfile(id).then((driver) => setDriver(driver));
  }, [getUserProfile, id]);
  return (
    <div className="w-full flex flex-col gap-3 ">
      <div className="flex items-center w-full gap-5">
        <div>
          <Image
            src={driver?.avatar || '/user-avatar.svg'}
            alt="user"
            width={120}
            height={120}
            className="w-[100px] h-[100px] rounded-full"
          />
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="text-[20px] font-semibold flex flex-wrap items-center gap-2">
            {driver?.first_name}
            <UserBadges
              verified={driver?.verified}
              premium={driver?.is_premium}
            />
          </h3>
          <span className="text-[--gray-150] font-semibold">
            {t('Age')}-{driver?.age}
          </span>
          <span className="text-[--black-100] font-semibold text-[16px]">
            {phone}
          </span>
        </div>
      </div>
      <div className="w-full flex items-center gap-x-3 border-b pb-5 justify-between mt-5">
        <div className="flex flex-col items-center w-[45%]">
          <Icon type="car" color="" className="w-7 h-7" />
          <span className="text-[28px] font-semibold">0</span>
          <p className="text-[#7C7C7C]">{ui('asDriver')}</p>
        </div>
        <div className="flex flex-col items-center w-[45%]">
          <Icon type="users" color="" className="w-8 h-8" />
          <span className="text-[28px] font-semibold">0</span>
          <p className="text-[#7C7C7C]">{ui('asPassenger')}</p>
        </div>
      </div>
      <div className="w-full mt-5">
        <div className="flex flex-col gap-y-3">
          <h1 className="text-[26px] font-semibold">{ui('rating')}</h1>
          <div className="flex gap-x-2 items-center ">
            <Icon type="star-fill" color="#FFBF3C" className="w-6 h-6" />
            <div className="flex text-[22px] gap-1 text-[--gray-150]">
              <span className="font-bold text-black">5.0 </span> из 5.0
            </div>
          </div>
          <div className="w-full flex flex-col items-center justify-center">
            <div className="w-[70%] ">
              <Image
                src="/not_rate.svg"
                alt="empty"
                width={80}
                height={80}
                className="w-full"
              />
            </div>
            <h4 className="text-[22px] w-[50%] font-semibold text-center">
              {ui('noReviews')}
            </h4>
          </div>
        </div>
      </div>
    </div>
  );
};
