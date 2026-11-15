import { useTranslations } from 'next-intl';
import React from 'react';
interface P {
  setVal: (val: string) => void;
}

const years = [
  { id: 1, seat: 1 },
  { id: 2, seat: 2 },
  { id: 3, seat: 3 },
  { id: 4, seat: 4 },
  { id: 5, seat: 5 },
  { id: 6, seat: 6 },
  { id: 7, seat: 7 },
  { id: 8, seat: 8 },
];
interface P {
  setVal: (val: string) => void;
  title: string | undefined;
}

export const CarSeats = ({ setVal, title }: P) => {
  const t = useTranslations('CarCreate');
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [value, setValue] = React.useState<number>();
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
        {t('Seats')}
        <span className="text-red-500">*</span>
      </label>
      <button
        className="rounded-2xl text-start outline-hidden py-3 h-[55px] focus:border-(--brand-100) placeholder:text-black w-full py-3 border-[#AAAAAA] px-5 text-[18px] font-semibold border"
        onClick={() => setIsOpen(true)}
      >
        {value ? value : title}
      </button>
      {isOpen && (
        <div className="dropdown w-[150px] gap-2 absolute bottom-[70px] max-h-[250px] overflow-y-scroll border bg-white rounded-xl shadow-lg  min-h-[100px]  py-3 flex flex-col">
          {years.map((year) => {
            return (
              <p
                key={year.id}
                className="cursor-pointer hover:bg-(--gray-50) px-2 text-[22px]"
                onClick={() => {
                  (setValue(year.seat),
                    setIsOpen(false),
                    setVal(year.seat.toString()));
                }}
              >
                {year.seat}
              </p>
            );
          })}
        </div>
      )}
    </div>
  );
};
