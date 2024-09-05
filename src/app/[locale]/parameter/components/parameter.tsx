"use client";
import React from "react";
import { EditAgain } from "./edit";
import { ProfileHeader } from "./profile-header";
import {
  getAccessToken,
  removeAccessToken,
  removeRefreshToken,
} from "@/shared/lib/cookies/token";
import { Button } from "@/app/[locale]/components/button";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "@/app/[locale]/components/icon";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { PremiumCard } from "@/app/[locale]/components/premium-card";
import { LogOutPopup } from "@/app/[locale]/components/logout-popup";
import { useLocale, useTranslations } from "next-intl";
import { ChangeLanguage } from "./change-language";
import { BaseSkeleton } from "@/shared/ui/loading-skeleton";

export const Parameter = () => {
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [isOpenLanguage, setIsOpenLanguage] = React.useState<boolean>(false);
  const [isLogout, setIsLogout] = React.useState<boolean>(false);
  const [isRegistered, setIsRegistered] = React.useState<boolean>(false);
  const [isWide, setIsWide] = React.useState<boolean>(false);
  const locale = useLocale();
  const t = useTranslations("IndexPage");

  const accessToken = getAccessToken();

  React.useEffect(() => {
    if (accessToken) {
      setIsRegistered(true);
    }
  }, [accessToken]);
  return (
    <div className={`w-full flex flex-col gap-3 ${isWide ? "hidden" : ""}`}>
      {isRegistered ? (
        <>
          <ProfileHeader />

          <PremiumCard />
          <EditAgain />
          <div className="flex flex-col w-full bg-white rounded-xl p-2">
            <h1 className="text-[22px] font-semibold px-2">Settings</h1>

            <ChangeLanguage
              isOpen={isOpenLanguage}
              setIsOpen={setIsOpenLanguage}
            />
          </div>
          <div
            className={clsx(
              "flex w-full w-full  justify-between bg-white lg:flex-row gap-x-4 cursor-pointer  py-3 px-3 rounded-xl"
            )}
            onClick={() => setIsLogout(true)}
          >
            <div
              className={clsx(
                "text-[18px] transition-all duration-150 cursor-pointer text-red-600"
              )}
            >
              {t("Logout")}
            </div>
          </div>
        </>
      ) : (
        <Link href={`/${locale}/register`} className="w-full">
          <Button
            title={t("Login")}
            className="!bg-[--black-100] h-[55px] text-[22px] font-semibold  w-full"
          />
        </Link>
      )}
      {isLogout && <LogOutPopup setIsOpen={setIsLogout} isOpen={isLogout} />}
    </div>
  );
};
