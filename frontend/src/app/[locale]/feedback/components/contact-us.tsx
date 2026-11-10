'use client';
import { getContacts } from '@/services/settings/api';
import { IContacts } from '@/services/settings/interfaces';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import React from 'react';

export const ContactUs = () => {
  const t = useTranslations('IndexPage');
  const [contacts, setContacts] = React.useState<IContacts[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const locale = useLocale();
  React.useEffect(() => {
    getContacts(locale).then((res) => {
      setContacts(res);
      setLoading(false);
    });
  }, [locale]);
  return (
    <div className="w-full flex flex-col   gap-3 h-auto bg-transparent">
      <div className="">
        <h1 className="font-semibold text-[20px]">{t('ContactUs')}</h1>
        <p className="text-[--gray-150] ">{t('ContactPlatforms')}</p>
      </div>
      <div className="flex md:flex-row flex-col gap-4 items-start mt-3 w-full justify-between">
        <div className="flex flex-col gap-3 w-[50%] min-h-[180px]">
          <h1 className="font-semibold text-[20px]">{t('CustomerSupport')}</h1>
          {loading ? (
            <>
              <BaseSkeleton className="w-[280px] !h-10" />
              <BaseSkeleton className="w-[280px] !h-10" />
            </>
          ) : (
            <>
              {contacts.map((contact) => {
                return (
                  <div className="flex  items-center gap-2" key={contact.id}>
                    <Image
                      src={contact.icon}
                      alt={contact.name}
                      width={100}
                      height={100}
                      className="w-8 h-8"
                    />
                    <div>
                      <p className="text-[--gray-150]">{contact.name}</p>
                      <span>{contact.description}</span>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
