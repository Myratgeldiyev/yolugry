"use client";
import { Icon } from "@/app/components/icon";
import {
  removeAccessToken,
  removeRefreshToken,
} from "@/shared/lib/cookies/token";
import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export const Sidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const handleLogOut = () => {
    removeAccessToken();
    removeRefreshToken();
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("information");
    router.refresh();
    router.replace("/");
  };
  const isActive = (path: string) => pathname === path;
  return (
    <div className="lg:flex flex-col gap-5 hidden w-[25%]">
      <div className=" max-h-[380px] w-full items-center gap-y-3 flex flex-col bg-white py-3 px-4 rounded-3xl ">
        <Link
          href="/profile
"
          className={clsx(
            "flex flex-col w-full  lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/profile") ? "text-[#6D5686]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="user"
              color={isActive("/profile") ? "#906AF8" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/profile") ? "text-[#906AF8]" : "text-black"
            )}
          >
            Профиль
          </div>
        </Link>
        <Link
          href="/edit
"
          className={clsx(
            "flex flex-col w-full  lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/edit") ? "text-[#6D5686]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="burger"
              color={isActive("/edit") ? "#906AF8" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/edit") ? "text-[#906AF8]" : "text-black"
            )}
          >
            Редактировать профиль
          </div>
        </Link>
        <Link
          href="/car
"
          className={clsx(
            "flex flex-col w-full  lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/car") ? "text-[#6D5686]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="car"
              color={isActive("/car") ? "#906AF8" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/car") ? "text-[#906AF8]" : "text-black"
            )}
          >
            Автомобиль
          </div>
        </Link>
        <Link
          href="/trips
"
          className={clsx(
            "flex flex-col w-full  lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/trips") ? "text-[#6D5686]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="location"
              color={isActive("/trips") ? "#906AF8" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/trips") ? "text-[#906AF8]" : "text-black"
            )}
          >
            Поездки
          </div>
        </Link>
        <Link
          href="/chat
"
          className={clsx(
            "flex flex-col w-full  lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/chat") ? "text-[#6D5686]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="message"
              color={isActive("/chat") ? "#906AF8" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/chat") ? "text-[#906AF8]" : "text-black"
            )}
          >
            Чаты
          </div>
        </Link>
        <Link
          href="/notifications
"
          className={clsx(
            "flex flex-col w-full  lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/notifications") ? "text-[#6D5686]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="bell"
              color={isActive("/notifications") ? "#906AF8" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/notifications") ? "text-[#906AF8]" : "text-black"
            )}
          >
            Уведомления
          </div>
        </Link>
        <div
          className={clsx(
            "flex flex-col w-full  lg:flex-row gap-x-4 cursor-pointer items-center py-2 px-3 rounded-xl"
          )}
          onClick={handleLogOut}
        >
          <div className="w-6 h-6">
            <Icon
              type="logout"
              color={isActive("/message") ? "#906AF8" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold"
            )}
          >
            Выйти
          </div>
        </div>
      </div>
      <div className="w-full cursor-pointer  transition-all duration-200 ease-in-out">
        <Image
          src="/premium.png"
          alt="btn"
          className="w-full hover:opacity-80"
          width={1000}
          height={1000}
        />
      </div>
    </div>
  );
};
