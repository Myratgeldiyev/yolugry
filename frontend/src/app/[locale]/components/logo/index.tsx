'use client';
import { API_V1 } from '@/shared/config/env';
import { Ilogo } from '@/services/settings/interfaces';
import { fetcher } from '@/shared/api/fetcher';
import useSettingsStore from '@/shared/store/settings/settingsStore';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import useSWR from 'swr';
interface P {
  theme: string;
}
export const Logo = ({ theme }: P) => {
  const [logos, setLogo] = React.useState<Ilogo>();
  const [isLoading, setIsloading] = React.useState<boolean>(true);
  const getLogo = useSettingsStore((state) => state.getLogo);

  const { data: logo, error } = useSWR(
    `${API_V1}/settings/logo?type=web&theme=${theme}`,
    fetcher,
  );

  React.useEffect(() => {
    getLogo(theme).then((logo) => setLogo(logo));
  }, [getLogo, theme]);
  React.useEffect(() => {
    if (logos?.logo) {
      setIsloading(false);
    }
  }, [logos?.logo]);
  return (
    <Link
      className="text-white text-[26px] font-semibold !w-[200px] max-h-[40px]"
      href="/"
    >
      {isLoading ? (
        <BaseSkeleton className="w-full h-[40px]" />
      ) : (
        <Image
          src={logos?.logo || ''}
          alt="logo"
          width={100}
          height={100}
          className="w-full h-[40px]"
          layout="intrinsic"
        />
      )}
    </Link>
  );
};
