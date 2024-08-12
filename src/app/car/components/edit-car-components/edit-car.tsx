import { Button } from "@headlessui/react";
import React from "react";
import { Brand } from "./brand";
import { Model } from "./model";
import { CarYear } from "./car-year";
import { CarSeats } from "./seats";
import { SubmitHandler, useForm } from "react-hook-form";
import { updateCar } from "@/services/car/api";
import useUserStore from "@/shared/store/user/userStore";
import { IUserCarResponse } from "@/services/user/interfaces";
interface FormProps {
  model_id: string;
  brand_id: string;
  year: string;
  carNumber: string;
  seats: string;
}
export const EditCar = () => {
  const [car, setCar] = React.useState<IUserCarResponse>();

  const [brand_id, setBrandId] = React.useState<string>("");
  const [modelId, setModelId] = React.useState<string>("");
  const [year, setYear] = React.useState<string>("");
  const [seats, setSeats] = React.useState<string>("");
  const [carNumber, setCarNumber] = React.useState<string>("");
  const { register, handleSubmit } = useForm<FormProps>();
  const getUserCar = useUserStore((state) => state.getUserCars);

  React.useEffect(() => {
    getUserCar().then((car) => setCar(car));
  }, [getUserCar]);
  const onSubmit: SubmitHandler<FormProps> = async ({ carNumber }) => {
    try {
      const formData = new FormData();
      formData.append("model_id", modelId);
      formData.append("brand_id", brand_id);
      formData.append("year", year);
      formData.append("number", carNumber);
      formData.append("seats", seats);

      console.log(formData);
      const carData = await updateCar(formData);
    } catch (error) {
      console.error(error);
    }
  };
  console.log(car?.model.name);
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col w-full ">
      <h1 className="text-[36px] font-semibold">Редактировать Автомобиль</h1>

      <div className="flex flex-col gap-3 w-full ">
        <Brand setValue={setBrandId} />
        <Model setValue={setModelId} />
        <CarYear setVal={setYear} />
        <CarSeats setVal={setSeats} />{" "}
        <div className="w-full flex flex-col gap-2">
          <label className="font-semibold text-[16px] pl-3">
            Гос номер<span className="text-red-500">*</span>
          </label>
          <input
            {...register("carNumber", {
              required: "Car number is required",
            })}
            type="text"
            maxLength={8}
            minLength={8}
            placeholder="AH0000AG"
            onChange={(e) => setCarNumber(e.target.value)}
            className="rounded-2xl uppercase outline-none focus:border-[--brand-100] w-full py-3 border-[#AAAAAA] px-5 text-[18px] font-semibold border"
          />
        </div>
        <Button
          title="Save changes"
          className="w-full !rounded-xl bg-[--brand-100] mt-3 text-[20px]"
          // onClick={saveNewValue}
          // disabled={disabled}
          // isLoading={loading}
        />
        <Button
          title="Delete account"
          className="w-full  !text-red-500 text-[20px] font-medium"
        />
      </div>
    </form>
  );
};
