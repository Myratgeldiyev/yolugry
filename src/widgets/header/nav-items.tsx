"use client";
import { Icon } from "@/app/components/icon";
import clsx from "clsx";
import Link from "next/link";

export const NavItems = () => {
  return (
    <div className="flex md:flex-row flex-col gap-y-6 xlg:gap-x-8 items-start xlg:items-center ml-5 w-full justify-between">
      <div className="flex items-center gap-x-8 lg:ml-20">
        <Link
          href="/search"
          className="flex flex-row gap-x-4 items-center hover:bg- py-2 px-3 rounded-xl"
        >
          <Icon type="search" color="white" className="!h-[16px]" />

          <div className="text-[12px] lg:text-[16px] text-gray-600 md:text-white   xl:text-[14px]  transition-all duration-150  xl:pb-0   cursor-pointer font-semibold">
            Найти
          </div>
        </Link>
        <Link
          href="/offer-seat"
          className="flex flex-row gap-x-4 py-2 px-3 rounded-xl  items-center"
        >
          <Icon type="add circle" color="white" className="!h-[22px]" />

          <div className="text-[12px] lg:text-[16px] text-gray-600 md:text-white   xl:text-[14px]  transition-all duration-150  xl:pb-0   cursor-pointer font-semibold">
            Создать
          </div>
        </Link>
        <Link
          href="/offer-seat"
          className="flex flex-row gap-x-4 py-2 px-3 rounded-xl items-center"
        >
          <Icon type="add circle" color="white" className="!h-[22px]" />

          <div className="text-[12px] lg:text-[16px] text-gray-600 md:text-white   xl:text-[14px]  transition-all duration-150  xl:pb-0   cursor-pointer font-semibold">
            Поездки
          </div>
        </Link>
      </div>
      <div className="flex items-center gap-x-5">
        <Link
          href="/messages"
          className="flex flex-row gap-x-4 py-2 px-3 rounded-xl items-center"
        >
          <Icon type="bell" color="white" className="!h-[22px]" />
        </Link>
        <Link
          href="/messages"
          className="flex flex-row gap-x-4 py-2 px-3 rounded-xl items-center"
        >
          <Icon type="message" color="white" className="!h-[22px]" />
        </Link>
        <Link
          href="/register"
          className="flex flex-row gap-x-4 py-2 px-3 rounded-xl items-center"
        >
          <Icon type="user" color="white" className="!h-[22px]" />

          <div className="text-[12px] lg:text-[16px] text-gray-600 md:text-white   xl:text-[14px]  transition-all duration-150  xl:pb-0   cursor-pointer font-semibold">
            Войти
          </div>
        </Link>
      </div>
    </div>
  );
};
