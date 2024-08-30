"use client";
import { Button } from "@/app/components/button";
import { Icon } from "@/app/components/icon";
import { PremiumCard } from "@/app/components/premium-card";
import {
  removeAccessToken,
  removeRefreshToken,
} from "@/shared/lib/cookies/token";
import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React from "react";

export const Sidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const isApprove = localStorage.getItem("approve") || "";
  const handleLogOut = () => {
    removeAccessToken();
    removeRefreshToken();
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("information");

    router.replace("/");
    setTimeout(() => {
      router.refresh();
    }, 100);
  };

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
    if (!allowedPaths.includes(pathname)) {
    }
  });

  return (
    <form className="lg:flex flex-col gap-5 hidden w-[25%] ">
      <div className="max-h-[450px] w-full items-center gap-y-3 flex flex-col bg-white py-3 px-4 rounded-3xl ">
        <Link
          href="/profile"
          className={clsx(
            "flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/profile") ? "text-[--orange-50]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="user"
              color={isActive("/profile") ? "#f6a643" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/profile") ? "text-[--orange-50]" : "text-black"
            )}
          >
            Профиль
          </div>
        </Link>
        <Link
          href="/edit"
          className={clsx(
            "flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/edit") ? "text-[--orange-50]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="burger"
              color={isActive("/edit") ? "#f6a643" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/edit") ? "text-[--orange-50]" : "text-black"
            )}
          >
            Редактировать профиль
          </div>
        </Link>
        <Link
          href={
            isApprove === "approve"
              ? "/driver-license/approve"
              : "/driver-license"
          }
          className={clsx(
            "flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive(
              isApprove === "approve"
                ? "/driver-license/approve"
                : "/driver-license"
            )
              ? "text-[--orange-50]"
              : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="driver-license"
              color={
                isActive(
                  isApprove === "approve"
                    ? "/driver-license/approve"
                    : "/driver-license"
                )
                  ? "#f6a643"
                  : "#000"
              }
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive(
                isApprove === "approve"
                  ? "/driver-license/approve"
                  : "/driver-license"
              )
                ? "text-[--orange-50]"
                : "text-black"
            )}
          >
            Driver license
          </div>
        </Link>
        <Link
          href="/car"
          className={clsx(
            "flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/car") ? "text-[--orange-50]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="car"
              color={isActive("/car") ? "#f6a643" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/car") ? "text-[--orange-50]" : "text-black"
            )}
          >
            Автомобиль
          </div>
        </Link>
        <Link
          href="/trips"
          className={clsx(
            "flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/trips") ? "text-[--orange-50]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="location"
              color={isActive("/trips") ? "#f6a643" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/trips") ? "text-[--orange-50]" : "text-black"
            )}
          >
            Поездки
          </div>
        </Link>
        <Link
          href="/chat"
          className={clsx(
            "flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/chat") ? "text-[--orange-50]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="message"
              color={isActive("/chat") ? "#f6a643" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/chat") ? "text-[--orange-50]" : "text-black"
            )}
          >
            Чаты
          </div>
        </Link>
        <Link
          href="/notifications"
          className={clsx(
            "flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive("/notifications") ? "text-[--orange-50]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="bell"
              color={isActive("/notifications") ? "#f6a643" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive("/notifications") ? "text-[--orange-50]" : "text-black"
            )}
          >
            Уведомления
          </div>
        </Link>

        <div
          className={clsx(
            "flex flex-col w-full lg:flex-row gap-x-4 cursor-pointer items-center py-2 px-3 rounded-xl"
          )}
          onClick={handleLogOut}
        >
          <div className="w-6 h-6">
            <Icon
              type="logout"
              color={isActive("/message") ? "#f6a643" : "#000"}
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

      <PremiumCard />
    </form>
  );
};
