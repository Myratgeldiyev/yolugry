'use client';
import { toLocalDateString } from '@/shared/lib/date';

import { Icon } from '@/app/[locale]/components/icon';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import React, { useRef } from 'react';
import { EditDate } from './edit-date';

interface P {
  setValue: (val: string) => void;
  age?: string;
  setDisabled: (val: boolean) => void;
}

export const DateTime = ({ setValue, age, setDisabled }: P) => {
  const t = useTranslations('IndexPage');
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [dateVal, setDateVal] = React.useState<string>('');

  const formatDate = (dateString: string): string => {
    if (!dateString) {
      return age ? age.split('-').reverse().join('.') : t('SelectDate');
    }
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return t('InvalidDate');

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    return `${day}.${month}.${year}`;
  };

  React.useEffect(() => {
    setValue(dateVal);
  }, [dateVal, setValue]);

  const dateRef = useRef<HTMLDivElement>(null);

  return (
    <div className="min-w-[300px] md:min-w-full  flex flex-col gap-2 relative">
      <div className="flex w-full justify-between border-[#E2E4E9] relative cursor-pointer gap-3 border rounded-2xl px-3 items-center">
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
        <div ref={dateRef} className="w-full absolute bottom-[80px] ">
          <EditDate
            setDisabled={setDisabled}
            className=" shadow-lg border! w-full max-w-[455px] md:w-[70%] z-50"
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
