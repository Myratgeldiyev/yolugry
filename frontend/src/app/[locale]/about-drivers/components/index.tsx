'use client';
import { getAboutDrivers } from '@/services/settings/api';
import { IAboutDrivers } from '@/services/settings/interfaces';
import { Container } from '@/shared/ui/container';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React from 'react';
import { Icon } from '../../components/icon';

export const Drivers = () => {
  const [aboutDrivers, setAboutDrivers] = React.useState<IAboutDrivers | null>(
    null,
  );
  const t = useTranslations('IndexPage');
  const ui = useTranslations('UI');
  const locale = useLocale();
  const { back } = useRouter();

  React.useEffect(() => {
    getAboutDrivers(locale).then((res) => setAboutDrivers(res));
  }, [locale]);

  if (!aboutDrivers) {
    return <div>{ui('loading')}</div>;
  }

  return (
    <div className="w-full flex flex-col gap-3 lg:mt-[100px] h-auto bg-transparent">
      <Container>
        <div className="flex items-center w-full py-3">
          <button
            className="w-full lg:hidden justify-between flex items-center gap-1"
            onClick={() => back()}
          >
            <Icon type="back-arrow" />
            <p className="text-[18px] font-medium">{t('Driver')}</p>
            <span className="w-[18px]"></span>
          </button>
        </div>
        <div
          className=""
          key={aboutDrivers.id}
          dangerouslySetInnerHTML={{ __html: aboutDrivers.description }}
        />
      </Container>
    </div>
  );
};
