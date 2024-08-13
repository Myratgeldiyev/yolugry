"use client";

import { IUserCarResponse } from "@/services/user/interfaces";
import useUserStore from "@/shared/store/user/userStore";
import Image from "next/image";
import React from "react";
interface P {
  setValue: (val: string) => void;
}
export const UserCar = ({ setValue }: P) => {
  const [car, setCar] = React.useState<IUserCarResponse>();
  const getCar = useUserStore((state) => state.getUserCars);
  React.useEffect(() => {
    getCar().then((car) => setCar(car));
  }, [getCar]);
  React.useEffect(() => {
    setValue(car?.id || "");
  }, [car]);
  return (
    <div className="flex flex-col w-full gap-5 mt-3 ">
      <h1 className="text-[22px] font-semibold">Автомобиль</h1>
      <div className="flex w-full gap-5 mt-1 items-center">
        <div>
          <Image
            src={"/user-avatar.svg"}
            alt="car"
            width={80}
            height={80}
            className="w-[80px] h-[80px] rounded-lg"
          />
        </div>
        <div className="flex flex-col">
          <h1 className="text-[22px] font-semibold">
            {car?.model.brand.name},{car?.model.name}
          </h1>
          <p className="text-[#aaaaaa] uppercase">{car?.number}</p>
        </div>
      </div>
    </div>
  );
};
