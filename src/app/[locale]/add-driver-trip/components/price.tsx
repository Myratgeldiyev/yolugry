'use client';

import { Icon } from '@/app/[locale]/components/icon';
import { useTranslations } from 'next-intl';
import React from 'react';

interface P {
  setValue: (val: string) => void;
}
export const Price = ({ setValue }: P) => {
  const [pasNum, setPasNum] = React.useState<number>(5);
  const t = useTranslations('IndexPage');

  const [addColor, setAddColor] = React.useState<string>('#f6a643');
  const [minColor, setMinColor] = React.useState<string>('#6f8b90');
  const [isOpen, setIsOpen] = React.useState<boolean>(false);

  const handleAddPasNum = () => {
    if (pasNum < 250) {
      setPasNum(pasNum + 5);
      setMinColor('#f6a643');
      if (pasNum + 5 === 250) {
        setAddColor('#6f8b90');
      } else {
        setAddColor('#f6a643');
      }
    }
  };

  const handleRemovePasNum = () => {
    if (pasNum > 5) {
      setPasNum(pasNum - 5);
      setAddColor('#f6a643');
      if (pasNum - 5 === 5) {
        setMinColor('#6f8b90');
      } else {
        setMinColor('#f6a643');
      }
    }
  };

  const handleClickOutside = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest('.passenger')) {
      setIsOpen(false);
    }
  };

  React.useEffect(() => {
    if (isOpen) {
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
  }, [pasNum, setValue]);

  return (
    <div className="w-full flex flex-col gap-2 mt-3">
      <h1 className="text-[22px] font-semibold">{t('Expenses')}</h1>
      <div className="w-full left-0 bg-transparent rounded-xl">
        <div className="p-4 xlg:rounded-lg bg-transparent  justify-between flex flex-col items-center w-full xlg:h-auto">
          <div className="flex gap-x-5 items-center">
            <div onClick={handleRemovePasNum} className="">
              <Icon
                type="min circle"
                color={minColor}
                className="cursor-pointer w-10 h-10"
              />
            </div>
            <p className="text-[28px] flex font-semibold items-center justify-center">
              {pasNum} TMT
            </p>
            <div onClick={handleAddPasNum} className="">
              <Icon
                type="add circle"
                color={addColor}
                className="cursor-pointer w-10 h-10"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
