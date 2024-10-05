'use client';

import { Icon } from '@/app/[locale]/components/icon';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import React, { useRef } from 'react';
import { EditDate } from './edit-date';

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
    <div className="min-w-[300px] md:min-w-full flex flex-col gap-2  relative">
      <div className="flex  w-full justify-between border-[#E2E4E9] relative cursor-pointer gap-3 border rounded-2xl px-3  items-center">
        <div className="flex gap-3 items-center w-full">
          <button
            className="w-full py-4 pl-2 text-[18px] text-start font-semibold h-full"
            onClick={() => setIsOpen((current) => !current)}
          >
            {formatDate(dateVal)}
          </button>
        </div>
        <div className="">
          <Icon
            type="arrow-down"
            color="#000"
            className={clsx('transition-all w-7 h-7 duration-200 ', {
              'rotate-180 ': isOpen,
            })}
          />
        </div>
      </div>
      {isOpen && (
        <div ref={dateRef} className="w-full ">
          <EditDate
            className="left-0 shadow-lg mt-6 !border w-full max-w-[455px] md:w-[60%] z-50"
            setIsOpen={setIsOpen}
            onDateSelect={(date) =>
              setDateVal(date ? date.toISOString().split('T')[0] : '')
            }
          />
        </div>
      )}
    </div>
  );
};
