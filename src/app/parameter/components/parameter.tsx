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

export const Parameter = () => {
  const [isRegistered, setIsRegistered] = React.useState<boolean>(false);
  const [isWide, setIsWide] = React.useState<boolean>(false);
  const router = useRouter();
  const accessToken = getAccessToken();
  const handleLogOut = () => {
    removeAccessToken();
    removeRefreshToken();
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("information");
    router.refresh();
    router.replace("/");
  };
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const handleResize = () => {
        if (window.innerWidth > 800) {
          router.push("/");
          setIsWide(true);
        }
      };

      handleResize();

      window.addEventListener("resize", handleResize);

      return () => window.removeEventListener("resize", handleResize);
    }
  }, [router]);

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
            onClick={handleLogOut}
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
    </div>
  );
};
