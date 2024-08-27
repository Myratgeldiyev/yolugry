"use client";
import { Icon } from "@/app/components/icon";
import { getLogo } from "@/services/settings/api";
import { Ilogo } from "@/services/settings/interfaces";
import { getAccessToken } from "@/shared/lib/cookies/token";
import clsx from "clsx";
import Link from "next/link";
import React from "react";

export const NavItems = () => {
  const [isRegistered, setIsRegistered] = React.useState<boolean>(false);
  const accessToken = getAccessToken();

  React.useEffect(() => {
    if (accessToken) {
      setIsRegistered(true);
    } else {
      setIsRegistered(false);
    }
  }, [accessToken]);
  React.useEffect(() => {
    if (!accessToken) {
      localStorage.setItem("isRegistred", "false");
    } else {
      localStorage.setItem("isRegistred", "true");
    }
  }, [accessToken]);
  return (
    <div className="flex md:flex-row flex-col gap-y-6 xlg:gap-x-8 items-start xlg:items-center ml-5 w-full justify-between">
      <div className="flex items-center gap-x-8 lg:ml-10">
        {/* <Link
          href="/search"
          className="flex flex-row transtion-all duration-200 easi-in-out hover:bg-black/25 hover:bg-opacity-50  gap-x-4 items-center hover:bg- py-2 px-3 rounded-xl"
        >
          <Icon type="search" color="white" className="!h-[16px]" />

          <div className="text-[12px] lg:text-[16px] text-gray-600 md:text-white   xl:text-[14px]  transition-all duration-150  xl:pb-0   cursor-pointer font-semibold">
            Найти
          </div>
        </Link> */}
        <Link
          href={isRegistered ? "/add-trip" : "/register"}
          className="flex flex-row transtion-all duration-200 easi-in-out  gap-x-4 py-2 px-3 rounded-xl  items-center hover:bg-black/25 hover:bg-opacity-50"
        >
          <Icon type="add circle" color="white" className="!h-[22px]" />

          <div className="text-[12px] lg:text-[16px] text-gray-600 md:text-white   xl:text-[14px]  transition-all duration-150  xl:pb-0   cursor-pointer font-semibold">
            Создать
          </div>
        </Link>
        <Link
          href={isRegistered ? "/trips" : "/register"}
          className="flex transtion-all duration-200 easi-in-out  hover:bg-black/25 hover:bg-opacity-50 flex-row gap-x-4 py-2 px-3 rounded-xl items-center"
        >
          <Icon type="wayto" color="white" className="!h-[22px]" />

          <div className="text-[12px] lg:text-[16px] text-gray-600 md:text-white   xl:text-[14px]  transition-all duration-150  xl:pb-0   cursor-pointer font-semibold">
            Поездки
          </div>
        </Link>
      </div>
      <div className="flex items-center gap-x-5">
        <Link
          href="/messages"
          className="flex transtion-all duration-200 easi-in-out  hover:bg-black/25 hover:bg-opacity-50 flex-row gap-x-4 py-2 px-3 rounded-xl items-center"
        >
          <Icon type="bell" color="white" className="!h-[22px]" />
        </Link>
        <Link
          href="/messages"
          className="flex flex-row gap-x-4 py-2 px-3 rounded-xl items-center"
        >
          <Icon type="message" color="white" className="!h-[22px]" />
        </Link>
        {isRegistered ? (
          <Link
            href={isRegistered ? "/profile" : "/register"}
            className="flex transtion-all duration-200 easi-in-out  hover:bg-black/25 hover:bg-opacity-50 flex-row gap-x-4 py-2 px-3 rounded-xl items-center"
          >
            <Icon type="user" color="white" className="!h-[22px]" />

            <div className="text-[12px] lg:text-[16px] text-gray-600 md:text-white   xl:text-[14px]  transition-all duration-150  xl:pb-0   cursor-pointer font-semibold">
              Профиль
            </div>
          </Link>
        ) : (
          <Link
            href="/register"
            className="flex transtion-all duration-200 easi-in-out  hover:bg-black/25 hover:bg-opacity-50 flex-row gap-x-4 py-2 px-3 rounded-xl items-center"
          >
            <Icon type="user" color="white" className="!h-[22px]" />

            <div className="text-[12px] lg:text-[16px] text-gray-600 md:text-white   xl:text-[14px]  transition-all duration-150  xl:pb-0   cursor-pointer font-semibold">
              Войти
            </div>
          </Link>
        )}
      </div>
    </div>
  );
};
