'use client';
import { getAboutPassengers } from '@/services/settings/api';
import { IAboutPassengers } from '@/services/settings/interfaces';
import { Container } from '@/shared/ui/container';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React from 'react';
import { Icon } from '../../components/icon';

export const Passengers = () => {
  const [aboutPassengers, setAboutPassengers] =
    React.useState<IAboutPassengers | null>(null);
  const { back } = useRouter();
  const locale = useLocale();

  const t = useTranslations('IndexPage');
  React.useEffect(() => {
    getAboutPassengers(locale).then((res) => setAboutPassengers(res));
  }, [locale]);
  if (!aboutPassengers) {
    return <></>;
  }
  return (
    <div className="w-full flex flex-col gap-3 lg:mt-[100px] h-auto bg-transparent">
      <Container>
        <div className="flex items-center w-full py-3">
          <button
            className="w-full lg:hidden  justify-between flex items-center gap-1"
            onClick={() => back()}
          >
            <Icon type="back-arrow" />
            <p className="text-[18px] font-medium">{t('Passengers')}</p>
            <span className="w-[18px]"></span>
          </button>
        </div>
        <div
          className=""
          key={aboutPassengers?.id}
          dangerouslySetInnerHTML={{ __html: aboutPassengers?.description }}
        />
      </Container>
    </div>
  );
};
