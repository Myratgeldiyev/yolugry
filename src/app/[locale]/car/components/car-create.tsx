"use client";
import { Button } from "@/app/[locale]/components/button";
import { Icon } from "@/app/[locale]/components/icon";
import { ICarBrand, ICarResponse } from "@/services/car/interfaces";
import { useDebounce } from "@/shared/hooks/useDebounce";
import useCarStore from "@/shared/store/car/carStore";
import clsx from "clsx";
import Link from "next/link";
import React from "react";
import { Brand } from "./brand";
import { Model } from "./model";
import { CarYear } from "./car-year";
import { CarSeats } from "./seats";
import { SubmitHandler, useForm } from "react-hook-form";
import useUserStore from "@/shared/store/user/userStore";
import { IUserCarResponse } from "@/services/user/interfaces";
import Image from "next/image";
import { EditCar } from "./edit-car-components/edit-car";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
interface FormProps {
  model_id: string;
  brand_id: string;
  year: string;
  carNumber: string;
  seats: string;
}
export const CarCreate = () => {
  const t = useTranslations("IndexPage");

  const [disabled, setDisabled] = React.useState<boolean>(false);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [car, setCar] = React.useState<IUserCarResponse>();
  const [notFound, setNotFound] = React.useState<boolean>(false);
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [isOpenEdit, setIsOpenEdit] = React.useState<boolean>(false);
  const [brand_id, setBrandId] = React.useState<string>("");
  const [modelId, setModelId] = React.useState<string>("");
  const [year, setYear] = React.useState<string>("");
  const [seats, setSeats] = React.useState<string>("");
  const [carNumber, setCarNumber] = React.useState<string>("");
  const createCar = useCarStore((state) => state.addCar);
  const getCar = useUserStore((state) => state.getUserCars);
  const deleteCar = useCarStore((state) => state.removeCar);
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<FormProps>();
  const onSubmit: SubmitHandler<FormProps> = async ({ carNumber }) => {
    try {
      setLoading(true);
      setDisabled(true);
      const formData = new FormData();
      formData.append("model_id", modelId);
      formData.append("brand_id", brand_id);
      formData.append("year", year);
      formData.append("number", carNumber);
      formData.append("seats", seats);

      console.log(formData);
      createCar(formData);
    } catch (error) {
      console.error(error);
    } finally {
      router.refresh();
    }
  };
  const handleDeleteCar = () => {
    try {
      setLoading(true);
      setDisabled(true);
      deleteCar();
    } catch (error) {
      console.log(error);
    } finally {
      setDisabled(false);
      setLoading(false);
      router.refresh();
    }
  };
  React.useEffect(() => {
    getCar().then((car) => setCar(car));
    console.log("eee");
  }, [getCar]);
  React.useEffect(() => {
    if (car) {
      setNotFound(true);
    }
  }, [car]);
  return (
    <>
      {!notFound ? (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col w-full gap-8 bg-white shadow-md rounded-3xl py-4 lg:py-8 px-4  lg:px-7 "
        >
          {isOpen ? (
            <div className="w-full flex flex-col gap-3 ">
              <h1 className="text-[22px] flex self-start lg:text-[36px] font-semibold">
                {t("Car")}
              </h1>
              <Brand setValue={setBrandId} />
              <Model setValue={setModelId} />
              <div className="flex items-center gap-1 justify-between">
                <CarYear setVal={setYear} />
                <CarSeats setVal={setSeats} />
              </div>

              <div className="w-full flex flex-col gap-2">
                <label className="font-semibold text-[16px] pl-3">
                  {t("LicensePlate")}
                  <span className="text-red-500">*</span>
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
                className="w-full !rounded-xl bg-[--black-100]  h-[55px] mt-3 text-[20px]"
                onClick={handleSubmit(onSubmit)}
                disabled={disabled}
                isLoading={loading}
              />
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center gap-3">
                <h1 className="text-[22px] flex self-start lg:text-[36px] font-semibold">
                  {t("Car")}
                </h1>
                <Image
                  src="/not-foundcar.svg"
                  alt="not found"
                  width={120}
                  height={120}
                  className="w-full sm:w-[40%] lg:w-[60%]"
                />
                <h3 className="text-[22px] font-semibold text-center">
                  {t("NoCarFound")}
                </h3>
                <p className="text-[--gray-150] text-center">
                  {t("CarNotAdded")}
                </p>
                <Button
                  title={t("AddCar")}
                  className="bg-[--black-100] !rounded-lg w-full h-[55px] "
                  onClick={() => setIsOpen(true)}
                />
              </div>
            </>
          )}
        </form>
      ) : (
        <div className="flex flex-col w-full  bg-white shadow-md rounded-3xl py-4 lg:py-8 px-4  lg:px-7 ">
          {!isOpenEdit ? (
            <>
              <h1 className="text-[22px] flex self-start lg:text-[36px] font-semibold">
                Автомобиль
              </h1>
              <div className="flex w-full gap-5 mt-5 items-center">
                <div>
                  {/* <Image
                src={car?.photos[0].url || "/user-avatar.svg"}
                width={100}
                height={100}
                alt=""
                className="w-[130px] h-[100px] rounded-xl"
              /> */}
                  <Image
                    src={"/user-avatar.svg"}
                    width={100}
                    height={100}
                    alt=""
                    className="w-[80px] h-[80px]  rounded-xl"
                  />
                </div>
                <div className=" lg:text-[24px] font-semibold">
                  <h1 className="">
                    {car?.model.name},{car?.year}
                  </h1>

                  <p className="text-[--gray-150] text-[16px]">{car?.number}</p>
                </div>
              </div>

              <Button
                disabled={disabled}
                isLoading={loading}
                title="Delete"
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
