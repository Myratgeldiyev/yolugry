import { useTranslations } from 'next-intl';
import { Button } from '@/app/[locale]/components/button';
import { updateCar } from '@/services/car/api';
import { IUserCarResponse } from '@/services/user/interfaces';
import useUserStore from '@/shared/store/user/userStore';
import React from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Brand } from './brand';
import { CarYear } from './car-year';
import { Model } from './model';
import { CarSeats } from './seats';
interface FormProps {
  model_id: string;
  brand_id: string;
  year: string;
  carNumber: string;
  seats: string;
}
export const EditCar = () => {
  const ui = useTranslations('UI');
  const [car, setCar] = React.useState<IUserCarResponse>();

  const [brand_id, setBrandId] = React.useState<string>('');
  const [modelId, setModelId] = React.useState<string>('');
  const [year, setYear] = React.useState<string>('');
  const [seats, setSeats] = React.useState<string>('');
  const [carNumber, setCarNumber] = React.useState<string>('');
  const { register, handleSubmit } = useForm<FormProps>();
  const getUserCar = useUserStore((state) => state.getUserCars);

  React.useEffect(() => {
    getUserCar().then((car) => setCar(car));
  }, [getUserCar]);
  const onSubmit: SubmitHandler<FormProps> = async ({ carNumber }) => {
    try {
      const formData = new FormData();
      formData.append('model_id', modelId);
      formData.append('user', '3fa85f64-5717-4562-b3fc-2c963f66afa6');
      formData.append('year', year);
      formData.append('number', carNumber);
      formData.append('seats', seats);

      console.log(formData);
      const carData = await updateCar(formData);
    } catch (error) {
      console.error(error);
    }
  };
  console.log(car?.model.name);
  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col w-full h-full"
    >
      <h1 className="text-[22px] lg:text-[36px] font-semibold mb-3">
        {ui('editCar')}
      </h1>
      <div className="flex flex-col gap-3 w-full ">
        <Brand setValue={setBrandId} name={car?.model.brand.name} />
        <Model setValue={setModelId} name={car?.model.name} />
        <CarYear setVal={setYear} title={car?.year} />
        <CarSeats setVal={setSeats} title={car?.seats} />
        <div className="w-full flex flex-col gap-2">
          <label className="font-semibold text-[16px] pl-3">
            {ui('plate')}
            <span className="text-red-500">*</span>
          </label>
          <input
            {...register('carNumber', {
              required: 'Car number is required',
            })}
            type="text"
            maxLength={8}
            minLength={8}
            placeholder={car?.number}
            aria-label={car?.number}
            onChange={(e) => setCarNumber(e.target.value)}
            className="rounded-2xl uppercase outline-hidden focus:border-(--brand-100) w-full py-3 border-[#AAAAAA] px-5 text-[18px] font-semibold border"
          />
        </div>
        <Button
          title={ui('saveChanges')}
          className="w-full rounded-xl! bg-(--orange-50)! text-ink! mt-3 lg:text-[18px]"
          onClick={handleSubmit(onSubmit)}
        />

        <Button
          title={ui('deleteCar')}
          className="w-full bg-red-600! rounded-xl!   lg:text-[18px] font-medium"
        />
      </div>
    </form>
  );
};
