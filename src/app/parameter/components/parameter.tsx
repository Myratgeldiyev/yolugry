"use client";
import React from "react";
import { EditAgain } from "./edit";
import { ProfileHeader } from "./profile-header";
import {
  getAccessToken,
  removeAccessToken,
  removeRefreshToken,
} from "@/shared/lib/cookies/token";
import { Button } from "@/app/components/button";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "@/app/components/icon";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { PremiumCard } from "@/app/components/premium-card";
import { LogOutPopup } from "@/app/components/logout-popup";

export const Parameter = () => {
  const [isLogout, setIsLogout] = React.useState<boolean>(false);
  const [isRegistered, setIsRegistered] = React.useState<boolean>(false);
  const [isWide, setIsWide] = React.useState<boolean>(false);
  const router = useRouter();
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
              Выйти
            </div>
          </div>
        </>
      ) : (
        <Link href="/register" className="w-full">
          <Button
            title="Login"
            className="!bg-[--black-100] h-[55px] text-[22px] font-semibold  w-full"
          />
        </Link>
      )}
      {isLogout && <LogOutPopup setIsOpen={setIsLogout} isOpen={isLogout} />}
    </div>
  );
};
