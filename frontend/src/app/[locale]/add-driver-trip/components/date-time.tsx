'use client';
import { toLocalDateString } from '@/shared/lib/date';

import { DateInput } from '@/app/[locale]/components/date-input';
import { Icon } from '@/app/[locale]/components/icon';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import React, { useRef } from 'react';
import { Button } from '../../components/button';

interface P {
  setValue: (val: string) => void;
}
export const DateTime = ({ setValue }: P) => {
  const t = useTranslations('IndexPage');
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [dateVal, setDateVal] = React.useState<string>('');

  const formatDate = (dateString: string): string => {
    if (!dateString) return t('SelectDate');
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return t('InvalidDate');

    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
    };
    return new Intl.DateTimeFormat('en-GB', options).format(date);
  };

  React.useEffect(() => {
    setValue(dateVal);
  }, [dateVal, setValue]);
  const dateRef = useRef<HTMLDivElement>(null);

  return (
    <div className="lg:w-[50%] w-full flex flex-col gap-2  relative">
      <label className="text-[18px] font-medium ml-3">{t('TripDate')}</label>
      <div
        className={clsx(
          'flex  w-full justify-between border-[#AAAAAA] relative cursor-pointer gap-3 border rounded-xl px-3  items-center',
          { 'border-[--black-100]': isOpen },
        )}
      >
        <div className="flex gap-3 items-center w-full">
          <span className="py-4" aria-hidden="true">
            <Icon type="new-calendar" color="#000" className="w-5 h-5" />
          </span>
          <button
            className="w-full py-4 text-start h-full"
            onClick={() => {
              setIsOpen((current) => !current);
            }}
          >
            {formatDate(dateVal)}
          </button>
        </div>
        {!isOpen ? (
          <Icon type="arrow-right" className="w-9 h-9" color="#868C98" />
        ) : (
          <Button
            onClick={() => {
              setIsOpen((current) => !current);
            }}
            className="!px-0 w-6 !h-6"
            icon={<Icon type="close" color="#868C98" className="w-6 h-6" />}
          />
        )}
      </div>
      {isOpen && (
        <div ref={dateRef} className="w-full ">
          <DateInput
            className="left-0 shadow-lg mt-6 !border w-full max-w-[355px] lg:max-w-auto md:w-full z-50"
            setIsOpen={setIsOpen}
            onDateSelect={(date) =>
              setDateVal(date ? toLocalDateString(date) : '')
            }
          />
        </div>
      )}
    </div>
  );
};
