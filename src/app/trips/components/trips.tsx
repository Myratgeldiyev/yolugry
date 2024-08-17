"use client";
import { Button } from "@/app/components/button";
import clsx from "clsx";
import React from "react";
import { ActiveTrips } from "./active-trips";
import { FinishedTrips } from "./finished-trips";
import { CanceledTrips } from "./canceled-trips";

export const Trips = () => {
  const [isActive, setIsActive] = React.useState<boolean>(true);
  const [isEnded, setIsEnded] = React.useState<boolean>(false);
  const [isCanceled, setIsCanceled] = React.useState<boolean>(false);

  const handleSetActive = () => {
    setIsActive(true);
    setIsEnded(false);
    setIsCanceled(false);
  };

  const handleSetEnded = () => {
    setIsActive(false);
    setIsEnded(true);
    setIsCanceled(false);
  };

  const handleSetCanceled = () => {
    setIsActive(false);
    setIsEnded(false);
    setIsCanceled(true);
  };

  let content;
  if (isActive) {
    content = <ActiveTrips />;
  } else if (isEnded) {
    content = <FinishedTrips />;
  } else if (isCanceled) {
    content = <CanceledTrips />;
  }

  return (
    <div className="flex flex-col w-full h-full">
      <h1 className="text-[36px] font-semibold">Поездки</h1>
      <div className="flex w-full mt-5 gap-2 justify-between items-center">
        <Button
          title="Активные"
          className={clsx(
            "w-[28%] !px-2 sm:w-[31%] !text-[#7C7C7C] !h-[38px] !text-[12px] sm:!text-[18px] font-semibold",
            { "bg-[#ECECEC] !text-black": isActive }
          )}
          onClick={handleSetActive}
        />
        <Button
          title="Завершенные"
          className={clsx(
            "w-[28%] !px-2 sm:w-[31%] !text-[#7C7C7C] !h-[38px] !text-[12px] sm:!text-[18px] font-semibold",
            { "bg-[#ECECEC] !text-black": isEnded }
          )}
          onClick={handleSetEnded}
        />
        <Button
          title="Отмененные"
          className={clsx(
            "w-[28%] !px-2 sm:w-[31%] !text-[#7C7C7C] !h-[38px] !text-[12px] sm:!text-[18px] font-semibold",
            { "bg-[#ECECEC] !text-black": isCanceled }
          )}
          onClick={handleSetCanceled}
        />
      </div>
      <div className="w-full h-full">{content}</div>
    </div>
  );
};
