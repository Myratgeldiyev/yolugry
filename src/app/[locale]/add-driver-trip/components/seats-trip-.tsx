'use client';

import { Icon } from '@/app/[locale]/components/icon';
import { useTranslations } from 'next-intl';
import React from 'react';

interface P {
  setValue: (val: string) => void;
}
export const SeatsTrips = ({ setValue }: P) => {
  const hours = Array.from({ length: 8 }, (_, index) => `${index}`);
  const [startValue, setStartValue] = React.useState<string>('00:00');
  const [pasNum, setPasNum] = React.useState<number>(1);
  const t = useTranslations('IndexPage');

  const [addColor, setAddColor] = React.useState<string>('#f6a643');
  const [minColor, setMinColor] = React.useState<string>('#6f8b90');
  const [isOpen, setIsOpen] = React.useState<boolean>(false);

  const handleAddPasNum = () => {
    if (pasNum < 8) {
      setPasNum(pasNum + 1);
      setMinColor('#f6a643');
      if (pasNum + 1 === 8) {
        setAddColor('#6f8b90');
      } else {
        setAddColor('#f6a643');
      }
    }
  };

  const handleRemovePasNum = () => {
    if (pasNum > 1) {
      setPasNum(pasNum - 1);
      if (pasNum - 1 === 1) {
        setMinColor('#6f8b90');
      } else if (pasNum < 1) {
        setMinColor('#6f8b90');
      } else {
        setMinColor('#f6a643');
        setAddColor('#f6a643');
      }
    }
  };
  const handleClickOutside = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest('.passenger')) {
      setIsOpen(false);
    }
  };
  React.useEffect(() => {
    if (isOpen || isOpen) {
      document.addEventListener('click', handleClickOutside);
    } else {
      document.removeEventListener('click', handleClickOutside);
    }
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isOpen]);
  React.useEffect(() => {
    setValue(pasNum.toString());
  });
  return (
    <div className="w-full flex flex-col gap-2  relative">
      <label className="text-[18px] font-medium ml-3">
        {t('AvailableSeats')}
      </label>
      <div className="flex  w-full justify-between border-[#AAAAAA] relative cursor-pointer gap-3 border rounded-2xl px-3  items-center">
        <div className="flex gap-3 items-center w-full">
          <button className="py-4">
            <Icon type="users" color="#000" className="w-6 h-6" />
          </button>
          <button className="w-full py-4 text-start h-full">
            {pasNum} {t('AvailableSeat')}
          </button>
        </div>

        <div className="flex gap-x-5">
          <div onClick={handleRemovePasNum}>
            <Icon
              type="min circle"
              color={minColor}
              className="cursor-pointer"
            />
          </div>
          <div onClick={handleAddPasNum}>
            <Icon
              type="add circle"
              color={addColor}
              className="cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
