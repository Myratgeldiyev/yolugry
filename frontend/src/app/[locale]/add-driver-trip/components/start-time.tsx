import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import React from 'react';
import { Icon } from '../../components/icon';
interface P {
  setValue: (val: string) => void;
}
export const StartTime = ({ setValue }: P) => {
  const hours = Array.from({ length: 48 }, (_, index) => {
    const hour = String(Math.floor(index / 2)).padStart(2, '0');
    const minutes = index % 2 === 0 ? '00' : '30';
    return `${hour}:${minutes}`;
  });

  const [startValue, setStartValue] = React.useState<string>('00:00');
  const t = useTranslations('IndexPage');

  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const handleChangeValue = (e: string) => {
    setStartValue(e);
    setValue(e);
    setIsOpen(false);
  };

  return (
    <div className="lg:w-[50%] w-full flex flex-col gap-2 relative">
      <label className="text-[18px] font-medium ml-3">
        {t('DepartureTime')}
      </label>
      <div className="flex w-full justify-between border-[#AAAAAA] relative cursor-pointer gap-3 border rounded-2xl px-3 items-center">
        <div
          className="flex gap-3 items-center w-full"
          onClick={() => setIsOpen((current) => !current)}
        >
          <span className="py-4" aria-hidden="true">
            <Icon type="time" color="#000" className="w-6 h-6" />
          </span>
          <button className="w-full py-4 text-start h-full">
            {startValue}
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
        <div className="w-[20%] lg:w-auto z-30 max-h-[200px] overflow-y-scroll absolute top-[100px] shadow-lg border border-(--black-100) left-0 bg-white rounded-xl min-h-20">
          {hours.map((hour, idx) => {
            return (
              <div
                className="flex items-center gap-1 px-2 py-1"
                key={idx}
                onClick={() => handleChangeValue(hour)}
              >
                <p className="px-2 py-1 cursor-pointer  text-[18px] font-medium ">
                  {hour}
                </p>
                <Icon type="time" className="w-5 h-5" color="black" />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
