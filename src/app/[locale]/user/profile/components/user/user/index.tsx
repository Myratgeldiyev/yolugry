"use client";

import { Icon } from "@/app/[locale]/components/icon";
import { IUserProfile } from "@/services/user/interfaces";
import Image from "next/image";
import React from "react";
import { Comments } from "../../comments";
import { Loading } from "../../loading";
import { useTranslations } from "next-intl";
import useSWR from "swr";
import { getUser } from "@/services/user/api";
import { useRouter } from "next/navigation";

const fetcher = () => getUser();

const BASE_URL = process.env.NEXT_PUBLIC_BASE_IP;
export const User = () => {
  const t = useTranslations("IndexPage");
  const { back } = useRouter();
  const h = useTranslations("Header");

  const { data: user, error } = useSWR<IUserProfile>(
    `${BASE_URL}api/v1/user`,
    fetcher
  );

  const [isOpen, setIsOpen] = React.useState<boolean>(false);

  const calculateAge = (birth: string) => {
    const today = new Date();
    const birthDate = new Date(birth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();

    if (
      monthDifference < 0 ||
      (monthDifference === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age;
  };

  const age = user?.birth_date ? calculateAge(user.birth_date) : null;

  return (
    <div className="w-full flex fixed left-0 lg:static top-0 h-[calc(100vh)] lg:h-full flex-col gap-3 h-full bg-white lg:rounded-3xl py-8 px-3 lg:px-7">
      {!user ? (
        <Loading />
      ) : (
        <>
          <div className="w-full border-b pb-5 border-[--gray-50]">
            <div className="flex items-center w-full ">
              <button
                className="flex items-center gap-2 lg:hidden"
                onClick={() => back()}
              >
                <Icon type="back-arrow" />
                <p className="text-[18px] font-medium">{h("Profile")}</p>
              </button>
            </div>
            <div className="flex w-full mt-5 items-center gap-x-6 lg:mt-0">
              <Image
                src={user?.avatar || "/user-avatar.svg"}
                alt={user?.first_name || ""}
                width={80}
                height={80}
                className="w-[80px] h-[80px] md:w-[100px] md:h-[100px] rounded-full border"
              />
              <div className="flex flex-col">
                <h3 className="text-[26px] flex items-center gap-2 font-semibold">
                  {user?.first_name}{" "}
                  {user?.verified && (
                    <Icon type="premium-user" className="mt-1 h-5 w-5" />
                  )}
                </h3>
                <p className="">
                  {t("Age")} {age}
                </p>
              </div>
            </div>
            <div className="w-full flex items-center gap-x-3 justify-between mt-5">
              <div className="flex flex-col items-center w-[45%]">
                <Icon type="car" color="" className="w-7 h-7" />
                <span className="text-[28px] font-semibold">
                  {user?.completed_trips_as_driver}
                </span>
                <p className="text-[#7C7C7C]">{t("WasDriver")}</p>
              </div>
              <div className="flex flex-col items-center w-[45%]">
                <Icon type="users" color="" className="w-8 h-8" />
                <span className="text-[28px] font-semibold">
                  {user?.completed_trips_as_passenger}
                </span>
                <p className="text-[#7C7C7C]">{t("WasPassenger")}</p>
              </div>
            </div>
          </div>
          <div className="w-full mt-5">
            <div className="flex flex-col gap-y-3">
              <h1 className="text-[26px] font-semibold">{t("Rating")}</h1>
              <div className="flex gap-x-2 items-center">
                <Icon type="star-fill" color="#FFBF3C" className="w-6 h-6" />
                <div className="flex text-[22px] gap-1 text-[--gray-150]">
                  <span className="font-bold text-black">5.0 </span> {t("fr")}{" "}
                  5.0
                </div>
              </div>
              {isOpen ? (
                <div className="w-full flex flex-col items-center justify-center">
                  <div className="w-[70%]">
                    <Image
                      src="/not_rate.svg"
                      alt="empty"
                      width={80}
                      height={80}
                      className="w-full"
                    />
                  </div>
                  <h4 className="text-[18px] lg:text-[22px] w-[70%] lg:w-[50%] font-semibold text-center">
                    {t("NoReviewsYet")}
                  </h4>
                </div>
              ) : (
                <Comments setOpen={setIsOpen} />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
