'use client';
import { useTranslations } from 'next-intl';
import { Icon } from '@/app/[locale]/components/icon';
import { IBank } from '@/services/subscriptions/interfaces';
import useSubStore from '@/shared/store/subscriptions/useSubStore';
import clsx from 'clsx';
import Image from 'next/image';
import React from 'react';
interface P {
  setVal: (val: string) => void;
}
export const SelectBank = ({ setVal }: P) => {
  const ui = useTranslations('UI');
  const [value, setValue] = React.useState<string>('');
  const [banks, setBanks] = React.useState<IBank[]>([]);
  const [isOpenModal, setIsOpenModal] = React.useState<boolean>(false);
  const getBanks = useSubStore((state) => state.getBanks);
  React.useEffect(() => {
    getBanks().then((banks) => setBanks(banks));
  }, [getBanks]);
  return (
    <div className="flex flex-col relative w-full gap-3">
      <h3 className="">
        {ui('selectBank')} <span className="text-[--brand-100]">*</span>
      </h3>
      <div
        className={clsx(
          'flex w-full cursor-pointer items-center border rounded-xl  border-[#e3e3e3] p-2 justify-between transition-all duration-200',
          { 'border-[#000]': isOpenModal },
        )}
        onClick={() => setIsOpenModal((current) => !current)}
      >
        <p className="text-[#BBBBBB] text-[12px]">
          {value.length > 0 ? (
            <span className="text-[#000] text-[14px]">{value}</span>
          ) : (
            'Select a bank'
          )}
        </p>
        <Icon
          type="arrow-down"
          className={clsx('w-7 h-7 transition-all duration-200', {
            'translate-x rotate-180': isOpenModal,
          })}
          color={isOpenModal ? '#000' : '#BBBBBB'}
        />
      </div>
      {isOpenModal && (
        <div className="w-full absolute top-[90px] gap-3  border z-10 flex flex-col bg-white shadow-lg rounded-xl p-4">
          {banks.map((bank) => {
            return (
              <div
                key={bank.id}
                className="flex items-center gap-3 cursor-pointer"
                onClick={() => [
                  setValue(bank.name),
                  setIsOpenModal(false),
                  setVal(bank.id.toString()),
                ]}
              >
                <Image
                  src={bank.icon}
                  alt={bank.name}
                  width={80}
                  height={80}
                  className="w-[30px]"
                />
                <p className="">{bank.name}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
