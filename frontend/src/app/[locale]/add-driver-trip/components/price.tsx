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
    <div className="w-full flex flex-col gap-2  relative">
      <label className="text-[18px] font-medium ml-3">{t('Expenses')}</label>
      <div className="flex  w-full justify-between border-[#AAAAAA] relative cursor-pointer gap-3 border rounded-xl px-3 h-[55px]  items-center">
        <div onClick={handleRemovePasNum}>
          <Icon type="min-minus" color={minColor} className="cursor-pointer" />
        </div>
        <p className="text-[20px] text-(--orange-50) flex font-semibold items-center justify-center">
          {pasNum} TMT
        </p>
        <div onClick={handleAddPasNum}>
          <Icon type="max-plus" color={addColor} className="cursor-pointer" />
        </div>
      </div>
    </div>
  );
};
