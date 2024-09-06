"use client";
import { Button } from "@/app/[locale]/components/button";
import clsx from "clsx";
import React from "react";
import { ActiveTrips } from "./active-trips";
import { FinishedTrips } from "./finished-trips";
import { CanceledTrips } from "./canceled-trips";
import { getAccessToken } from "@/shared/lib/cookies/token";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Filter } from "./filter";
import { useTranslations } from "next-intl";

export const Trips = () => {
  const t = useTranslations("IndexPage");
  const h = useTranslations("Header");
  const [isActive, setIsActive] = React.useState<boolean>(true);
  const [isEnded, setIsEnded] = React.useState<boolean>(false);
  const [isCanceled, setIsCanceled] = React.useState<boolean>(false);
  const [filter, setFilter] = React.useState<string>("driver");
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
    content = <ActiveTrips filter={filter} />;
  } else if (isEnded) {
    content = <FinishedTrips filter={filter} />;
  } else if (isCanceled) {
    content = <CanceledTrips filter={filter} />;
  }

  return (
    <div className="flex flex-col w-full  h-[calc(100vh-15vh)] overflow-y-scroll lg:bg-white p-2 lg:p-5 rounded-3xl">
      <div className="flex w-full items-center justify-between">
        <h1 className="text-[22px] lg:text-[36px] font-semibold">
          {h("Trips")}
        </h1>
        <div className=" ">
          <Filter setFilter={setFilter} filter={filter} />
        </div>
      </div>
      <div className="flex w-full mt-5 bg-white lg:bg-[#e3e3e3] p-1 gap-1 rounded-lg justify-between items-center">
        <Button
          title={t("Active")}
          className={clsx(
            "  w-[33%] !rounded-lg lg:bg-white !text-[#000] !h-[45px]  sm:!text-[18px] !text-[12px] font-semibold",
            { "!bg-[--black-100] !text-white": isActive }
          )}
          onClick={handleSetActive}
        />
        <Button
          title={t("Finished")}
          className={clsx(
            "  w-[33%] !rounded-lg lg:bg-white !text-[#000] !h-[45px]  sm:!text-[18px] !text-[12px] font-semibold",
            { "!bg-[--black-100] !text-white": isEnded }
          )}
          onClick={handleSetEnded}
        />
        <Button
          title={t("Cancelled")}
          className={clsx(
            "  w-[33%] !rounded-lg lg:bg-white !text-[#000] !h-[45px]  sm:!text-[18px] !text-[12px] font-semibold",
            { "!bg-[--black-100] !text-white": isCanceled }
          )}
          onClick={handleSetCanceled}
        />
      </div>
      <div className="w-full lg:h-full overflow-y-scroll">{content}</div>
    </div>
  );
};
