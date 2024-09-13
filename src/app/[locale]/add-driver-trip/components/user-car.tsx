"use client";

import { Button } from "@/app/[locale]/components/button";
import { Icon } from "@/app/[locale]/components/icon";
import { IUserCarResponse } from "@/services/user/interfaces";
import useUserStore from "@/shared/store/user/userStore";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
interface P {
  setValue: (val: string) => void;
}
export const UserCar = ({ setValue }: P) => {
  const [car, setCar] = React.useState<IUserCarResponse>();
  const [available, setAvailable] = React.useState<boolean>(false);
  const getCar = useUserStore((state) => state.getUserCars);
  const t = useTranslations("IndexPage");
  const locale = useLocale();
  const router = useRouter();
  React.useEffect(() => {
    getCar().then((car) => setCar(car));
  }, [getCar]);
  React.useEffect(() => {
    setValue(car?.id || "");
    if (car?.id) {
      setAvailable(true);
    } else {
      setAvailable(false);
    }
  }, [car, setValue]);
  return (
    <div className="flex flex-col w-full gap-5 mt-3 ">
      <h1 className="text-[22px] font-semibold">{t("Car")}</h1>
      {available ? (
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
      ) : (
        <Link href={`/${locale}/user/car`}>
          <Button
            title={t("AddCar")}
            icon={<Icon type="add circle" color="#000" className="" />}
            className="!self-start !text-black !px-1 "
          />
        </Link>
      )}
    </div>
  );
};
