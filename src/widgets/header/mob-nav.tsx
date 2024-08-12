"use client";
import { Icon } from "@/app/components/icon";
import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const MobItems = () => {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <div className="flex gap-y-6 xlg:gap-x-8 items-start xlg:items-center w-full">
      <div className="flex w-full items-center gap-x-2 justify-between lg:ml-20">
        <Link
          href="/
          "
          className={clsx(
            "flex flex-col w-[15%] gap-y-1 lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/") ? "text-[#6D5686]" : ""
          )}
        >
          <Icon
            type="search"
            color={isActive("/") ? "#6D5686" : "#8E9AA7"}
            className="!h-[22px]"
          />
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/") ? "text-[#6D5686]" : "text-[#8E9AA7]"
            )}
          >
            Найти
          </div>
        </Link>

        <Link
          href="/trips"
          className={clsx(
            "flex flex-col w-[15%] gap-y-1 lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/trips") ? " text-[#6D5686]" : ""
          )}
        >
          <Icon
            type="add circle"
            color={isActive("/trips") ? "#6D5686" : "#8E9AA7"}
            className="!h-[22px]"
          />
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/trips") ? "text-[#6D5686]" : "text-[#8E9AA7]"
            )}
          >
            Поездки
          </div>
        </Link>

        <Link
          href="/offer-seat"
          className={clsx(
            "flex flex-col w-[15%] gap-y-1 lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/offer-seat") ? "text-[#6D5686]" : ""
          )}
        >
          <Icon
            type="add circle"
            color={isActive("/offer-seat") ? "#6D5686" : "#8E9AA7"}
            className="!h-[22px]"
          />
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/offer-seat") ? "text-[#6D5686]" : "text-[#8E9AA7]"
            )}
          >
            Создать
          </div>
        </Link>

        <Link
          href="/messages"
          className={clsx(
            "flex flex-col w-[15%] gap-y-1 lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/messages") ? "text-[#6D5686]" : ""
          )}
        >
          <Icon
            type="message"
            color={isActive("/messages") ? "#6D5686" : "#8E9AA7"}
            className="!h-[22px]"
          />
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/messages") ? "text-[#6D5686]" : "text-[#8E9AA7]"
            )}
          >
            Чаты
          </div>
        </Link>

        <Link
          href="/profile"
          className={clsx(
            "flex flex-col w-[15%] gap-y-1 lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/profile") ? "text-[#6D5686]" : ""
          )}
        >
          <Icon
            type="user"
            color={isActive("/profile") ? "#6D5686" : "#8E9AA7"}
            className="!h-[22px]"
          />
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/profile") ? "text-[#6D5686]" : "text-[#8E9AA7]"
            )}
          >
            Профиль
          </div>
        </Link>
      </div>
    </div>
  );
};
