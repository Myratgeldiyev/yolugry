"use client";
import { Button } from "@/app/[locale]/components/button";
import { Icon } from "@/app/[locale]/components/icon";
import { PremiumCard } from "@/app/[locale]/components/premium-card";
import {
  removeAccessToken,
  removeRefreshToken,
} from "@/shared/lib/cookies/token";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React from "react";

export const Sidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("IndexPage");
  const h = useTranslations("Header");

  const locale = useLocale();
  const localepath = (path: string) => `/${locale}${path}`;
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

  return (
    <form className="lg:flex flex-col gap-5 hidden w-[25%] ">
      <div className="max-h-[450px] w-full items-center gap-y-3 flex flex-col bg-white py-3 px-4 rounded-3xl ">
        <Link
          href={localepath("/profile")}
          className={clsx(
            "flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive(localepath("/profile")) ? "text-[--orange-50]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="user"
              color={isActive(localepath("/profile")) ? "#f6a643" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive(localepath("/profile"))
                ? "text-[--orange-50]"
                : "text-black"
            )}
          >
            {h("Profile")}
          </div>
        </Link>
        <Link
          href={localepath("/edit")}
          className={clsx(
            "flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive(localepath("/edit")) ? "text-[--orange-50]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="burger"
              color={isActive(localepath("/edit")) ? "#f6a643" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive(localepath("/edit"))
                ? "text-[--orange-50]"
                : "text-black"
            )}
          >
            {t("EditProfile")}
          </div>
        </Link>
        <Link
          href={
            isApprove === "approve"
              ? localepath("/driver-license/approve")
              : localepath("/driver-license")
          }
          className={clsx(
            "flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive(
              isApprove === "approve"
                ? localepath("/driver-license/approve")
                : localepath("/driver-license")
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
                    ? localepath("/driver-license/approve")
                    : localepath("/driver-license")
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
                  ? localepath("/driver-license/approve")
                  : localepath("/driver-license")
              )
                ? "text-[--orange-50]"
                : "text-black"
            )}
          >
            {t("DriverLicense")}
          </div>
        </Link>
        <Link
          href={localepath("/car")}
          className={clsx(
            "flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive(localepath("/car")) ? "text-[--orange-50]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="car"
              color={isActive(localepath("/car")) ? "#f6a643" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive(localepath("/car")) ? "text-[--orange-50]" : "text-black"
            )}
          >
            {t("Car")}
          </div>
        </Link>
        <Link
          href={localepath("/trips")}
          className={clsx(
            "flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive(localepath("/trips")) ? "text-[--orange-50]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="location"
              color={isActive(localepath("/trips")) ? "#f6a643" : "#000"}
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive(localepath("/trips"))
                ? "text-[--orange-50]"
                : "text-black"
            )}
          >
            {h("Trips")}
          </div>
        </Link>

        <Link
          href={localepath("/notifications")}
          className={clsx(
            "flex flex-col w-full lg:flex-row gap-x-4 items-center py-2 px-3 rounded-xl",
            isActive(localepath("/notifications")) ? "text-[--orange-50]" : ""
          )}
        >
          <div className="w-6 h-6">
            <Icon
              type="bell"
              color={
                isActive(localepath("/notifications")) ? "#f6a643" : "#000"
              }
              className="w-6 h-6"
            />
          </div>
          <div
            className={clsx(
              "text-[12px] lg:text-[16px] transition-all duration-150 cursor-pointer font-semibold",
              isActive(localepath("/notifications"))
                ? "text-[--orange-50]"
                : "text-black"
            )}
          >
            {t("Notification")}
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
            {t("Logout")}
          </div>
        </div>
      </div>

      <PremiumCard />
    </form>
  );
};
