import { useTranslations } from 'next-intl';
import React from 'react';

interface P {
  setVal: (val: string) => void;
  title: string | undefined;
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

export const CarYear = ({ setVal, title }: P) => {
  const ui = useTranslations('UI');
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [value, setValue] = React.useState<string>('');
  const handleClickOutside = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest('.dropdown')) {
      setIsOpen(false);
    }
  };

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
        {ui('year')}
        <span className="text-red-500">*</span>
      </label>
      <button
        className="rounded-2xl text-start outline-hidden py-3 h-[55px] focus:border-(--brand-100) placeholder:text-black w-full py-3 border-[#AAAAAA] px-5 text-[18px] font-semibold border"
        onClick={() => setIsOpen(true)}
      >
        {value ? value : title}
      </button>
      {isOpen && (
        <div className="dropdown w-[250px] gap-2 absolute bottom-[180px] max-h-[250px] overflow-y-scroll border bg-white rounded-xl shadow-lg  min-h-[100px]  py-3 flex flex-col">
          {years.map((year) => {
            return (
              <p
                key={year.id}
                className="cursor-pointer hover:bg-(--gray-50) px-2 text-[22px]"
                onClick={() => {
                  (setValue(year.year), setIsOpen(false), setVal(year.year));
                }}
              >
                {year.year}
              </p>
            );
          })}
        </div>
      )}
    </div>
  );
};
