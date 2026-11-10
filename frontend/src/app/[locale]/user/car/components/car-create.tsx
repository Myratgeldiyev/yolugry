'use client';

import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import { createCar, deleteCar } from '@/services/car/api';
import { getUserCars } from '@/services/user/api';
import { IUserCarResponse } from '@/services/user/interfaces';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { API_V1 } from '@/shared/config/env';
import useSWR from 'swr';
import { Brand } from './brand';
import { CarYear } from './car-year';
import { EditCar } from './edit-car-components/edit-car';
import { Model } from './model';

interface FormProps {
  model_id: string;
  brand_id: string;
  year: string;
  carNumber: string;
  seats: string;
}

export const CarCreate = () => {
  const ui = useTranslations('UI');
  const t = useTranslations('IndexPage');

  const [disabled, setDisabled] = React.useState<boolean>(true);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [isOpenEdit, setIsOpenEdit] = React.useState<boolean>(false);
  const [brand_id, setBrandId] = React.useState<string>('');
  const [modelId, setModelId] = React.useState<string>('');
  const [year, setYear] = React.useState<string>('');
  const [seats, setSeats] = React.useState<string>('');
  const [carNumber, setCarNumber] = React.useState<string>('');
  const fetcher = () => getUserCars();
  const { back } = useRouter();

  const {
    data: car,
    error: carError,
    mutate: mutateCar,
  } = useSWR<IUserCarResponse>(`${API_V1}/user/car`, fetcher);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormProps>();

  const onSubmit: SubmitHandler<FormProps> = async ({ carNumber }) => {
    try {
      setLoading(true);
      setDisabled(true);

      const formData = new FormData();
      formData.append('model_id', modelId);
      formData.append('brand_id', brand_id);
      formData.append('year', year);
      formData.append('number', carNumber.toUpperCase());
      formData.append('seats', '4');

      await createCar(formData);
      mutateCar();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setDisabled(false);
    }
  };

  const handleDeleteCar = async () => {
    try {
      setLoading(true);
      setDisabled(true);
      await deleteCar();
      mutateCar();
    } catch (error) {
      console.log(error);
    } finally {
      setDisabled(false);
      setLoading(false);
    }
  };
  React.useEffect(() => {
    if (modelId && brand_id && year && carNumber) {
      setDisabled(false);
    } else {
      setDisabled(true);
    }
  }, [modelId, brand_id, year, carNumber]);

  return (
    <>
      {' '}
      <button
        className="flex items-center gap-2 lg:hidden mb-5"
        onClick={() => back()}
      >
        <Icon type="back-arrow" />
        <p className="text-[18px] font-medium"> {t('Car')}</p>
      </button>
      {!car ? (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col w-full gap-8 bg-white shadow-md rounded-3xl py-4 lg:py-8 px-4 lg:px-7"
        >
          {' '}
          {isOpen ? (
            <div className="w-full flex flex-col gap-3">
              <h1 className="text-[18px] flex self-start font-medium">
                {t('Car')}
              </h1>
              <div className="flex lg:flex-row flex-col items-center w-full gap-3 ">
                <Brand setValue={setBrandId} />
                <Model setValue={setModelId} />
              </div>
              <div className="flex items-center lg:flex-row flex-col gap-3 justify-between">
                <CarYear setVal={setYear} />
                <div className="w-full flex flex-col gap-2">
                  <label className="font-semibold text-[16px] pl-3">
                    {t('LicensePlate')}
                  </label>
                  <input
                    {...register('carNumber', {
                      required: 'Car number is required',
                    })}
                    type="text"
                    maxLength={8}
                    minLength={8}
                    placeholder="BI 0000 AG "
                    aria-label="BI 0000 AG "
                    onChange={(e) => setCarNumber(e.target.value)}
                    className="rounded-xl uppercase outline-none focus:border-[--black-100] w-full py-3 border-[#E2E4E9] px-3 text-[18px] font-semibold border"
                  />
                </div>
              </div>

              <Button
                title={t('SaveChanges')}
                className="w-full !rounded-xl bg-[--black-100] h-[55px] mt-3 "
                onClick={handleSubmit(onSubmit)}
                disabled={disabled}
                isLoading={loading}
              />
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <h1 className="text-[22px] flex self-start lg:text-[36px] font-semibold">
                {t('Car')}
              </h1>
              <Image
                src="/not-foundcar.svg"
                alt="not found"
                width={120}
                height={120}
                className="w-full sm:w-[40%] lg:w-[60%]"
              />
              <h3 className="text-[22px] font-semibold text-center">
                {t('NoCarFound')}
              </h3>
              <p className="text-[--gray-150] text-center">
                {t('CarNotAdded')}
              </p>
              <Button
                title={t('AddCar')}
                className="bg-[--black-100] !rounded-lg w-full h-[55px]"
                onClick={() => setIsOpen(true)}
              />
            </div>
          )}
        </form>
      ) : (
        <div className="flex flex-col w-full bg-white shadow-md rounded-3xl py-4 lg:py-8 px-4 lg:px-7">
          {!isOpenEdit ? (
            <>
              <h1 className="text-[22px] flex self-start lg:text-[36px] font-semibold">
                {ui('car')}
              </h1>
              <div className="flex w-full gap-5 mt-5 items-center">
                <div>
                  <Image
                    src={'/user-avatar.svg'}
                    width={100}
                    height={100}
                    alt=""
                    className="w-[80px] h-[80px] rounded-xl"
                  />
                </div>
                <div className="lg:text-[24px] font-semibold">
                  <h1>
                    {car.model.brand.name} {car?.model.name}, {car?.year}
                  </h1>
                  <p className="text-[--gray-150] text-[16px]">{car?.number}</p>
                </div>
              </div>

              <Button
                disabled={disabled}
                isLoading={loading}
                title={t('Delete')}
                className="w-full bg-red-600 mt-6 !rounded-xl"
                onClick={handleDeleteCar}
                icon={<Icon type="bin" className="w-5 h-5" color="white" />}
              />
            </>
          ) : (
            <EditCar />
          )}
        </div>
      )}
    </>
  );
};
