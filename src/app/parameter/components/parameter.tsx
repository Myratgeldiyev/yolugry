"use client";
import React from "react";
import { EditAgain } from "./edit";
import { ProfileHeader } from "./profile-header";
import { getAccessToken } from "@/shared/lib/cookies/token";
import { Button } from "@/app/components/button";
import Link from "next/link";

export const Parameter = () => {
  const [isRegistered, setIsRegistered] = React.useState<boolean>(false);
  const accessToken = getAccessToken();

  React.useEffect(() => {
    if (accessToken) {
      setIsRegistered(true);
    }
  }, [accessToken]);

  return (
    <div className="w-full flex flex-col gap-3">
      {isRegistered ? (
        <>
          <ProfileHeader />
          <EditAgain />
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
