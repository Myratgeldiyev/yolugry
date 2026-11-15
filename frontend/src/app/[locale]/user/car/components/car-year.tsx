import { useTranslations } from 'next-intl';
import React from 'react';

interface P {
  setVal: (val: string) => void;
}
const years = [
  { id: 1, year: '2023' },
  { id: 2, year: '2022' },
  { id: 3, year: '2021' },
  { id: 4, year: '2020' },
  { id: 5, year: '2019' },
  { id: 6, year: '2018' },
  { id: 7, year: '2017' },
  { id: 8, year: '2016' },
  { id: 9, year: '2015' },
  { id: 10, year: '2014' },
  { id: 11, year: '2013' },
  { id: 12, year: '2012' },
  { id: 13, year: '2011' },
  { id: 14, year: '2010' },
  { id: 15, year: '2009' },
];

export const CarYear = ({ setVal }: P) => {
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [value, setValue] = React.useState<string>('');
  const handleClickOutside = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest('.dropdown')) {
      setIsOpen(false);
    }
  };
  const t = useTranslations('CarCreate');

  React.useEffect(() => {
    if (isOpen) {
      document.addEventListener('click', handleClickOutside);
      document.body.classList.add('no-scroll');
    } else {
      document.removeEventListener('click', handleClickOutside);
      document.body.classList.remove('no-scroll');
    }
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.body.classList.remove('no-scroll');
    };
  }, [isOpen]);
  return (
    <div className="w-full flex flex-col gap-2">
      <label className="font-semibold text-[16px] pl-3">
        {t('Year of issue')}
      </label>
      <input
        value={value}
        maxLength={4}
        className="rounded-xl text-start outline-hidden  h-[55px] focus:border-(--black-100)  w-full py-3 border-[#E2E4E9] px-5 text-[18px] font-semibold border"
        placeholder=""
        aria-label=""
        onChange={(e) => {
          (setValue(e.target.value), setVal(e.target.value));
        }}
      />
    </div>
  );
};
