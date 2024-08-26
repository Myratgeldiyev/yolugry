"use client";
import { Icon } from "@/app/components/icon";
import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
interface P {
  setIsOpen: (val: boolean) => void;
}
export const MobItems = ({ setIsOpen }: P) => {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;
  const allowedPaths = [
    "/profile",
    "/edit",
    "/driver-license",
    "/car",
    "/trips",
    "/chat",
    "/notifications",
  ];

  React.useEffect(() => {
    const checkConditions = () => {
      if (typeof window !== "undefined") {
        if (window.innerWidth < 1056 || !allowedPaths.includes(pathname)) {
          setIsOpen(false);
        }
      }
    };

    checkConditions();

    window.addEventListener("resize", checkConditions);

    return () => {
      window.removeEventListener("resize", checkConditions);
    };
  }, [pathname, allowedPaths, setIsOpen]);
  return (
    <div className="flex gap-y-6 xlg:gap-x-8 items-start xlg:items-center w-full">
      <div className="flex w-full items-center gap-x-2 justify-between lg:ml-20">
        <Link
          href="/
         "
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
