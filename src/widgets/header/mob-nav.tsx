"use client";
import { Icon } from "@/app/components/icon";
import clsx from "clsx";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React from "react";
interface P {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}
export const MobItems = ({ setIsOpen, isOpen }: P) => {
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path;

  const validPaths = ["/", "/trips", "/add-trip", "/messages", "/parameter"];

  React.useEffect(() => {
    if (!validPaths.includes(pathname)) {
      setIsOpen(!isOpen);
    }
  }, [pathname, setIsOpen]);
  return (
    <div className="flex md:hidden px-3 fixed bottom-0 gap-y-6 bg-white xlg:gap-x-8 items-start xlg:items-center w-full">
      <div className="flex w-full items-center  justify-between lg:ml-20">
        <Link
          href="/"
          className={clsx(
            "flex flex-col w-[15%] gap-y-1 lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/") ? "text-[--orange-50]" : ""
          )}
        >
          <Icon
            type="search"
            color={isActive("/") ? "#f6a643" : "#8E9AA7"}
            className="!h-[22px]"
          />
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/") ? "text-[--orange-50]" : "text-[#8E9AA7]"
            )}
          >
            Найти
          </div>
        </Link>

        <Link
          href="/trips"
          className={clsx(
            "flex flex-col w-[15%] gap-y-1 lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/trips") ? " text-[--orange-50]" : ""
          )}
        >
          <Icon
            type="wayto"
            color={isActive("/trips") ? "#f6a643" : "#8E9AA7"}
            className="!h-[22px]"
          />
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/trips") ? "text-[--orange-50]" : "text-[#8E9AA7]"
            )}
          >
            Поездки
          </div>
        </Link>

        <Link
          href="/add-trip"
          className={clsx(
            "flex flex-col w-[15%] gap-y-1 lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/add-trip") ? "text-[--orange-50]" : ""
          )}
        >
          <Icon
            type="add circle"
            color={isActive("/add-trip") ? "#f6a643" : "#8E9AA7"}
            className="!h-[22px]"
          />
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/add-trip") ? "text-[--orange-50]" : "text-[#8E9AA7]"
            )}
          >
            Создать
          </div>
        </Link>

        <Link
          href="/messages"
          className={clsx(
            "flex flex-col w-[15%] gap-y-1 lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/messages") ? "text-[--orange-50]" : ""
          )}
        >
          <Icon
            type="message"
            color={isActive("/messages") ? "#f6a643" : "#8E9AA7"}
            className="!h-[22px]"
          />
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/messages") ? "text-[--orange-50]" : "text-[#8E9AA7]"
            )}
          >
            Чаты
          </div>
        </Link>

        <Link
          href="/parameter"
          className={clsx(
            "flex flex-col w-[15%] gap-y-1 lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/parameter") ? "text-[--orange-50]" : ""
          )}
        >
          <Icon
            type="user"
            color={isActive("/parameter") ? "#f6a643" : "#8E9AA7"}
            className="!h-[22px]"
          />
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/parameter") ? "text-[--orange-50]" : "text-[#8E9AA7]"
            )}
          >
            Профиль
          </div>
        </Link>
      </div>
    </div>
  );
};
