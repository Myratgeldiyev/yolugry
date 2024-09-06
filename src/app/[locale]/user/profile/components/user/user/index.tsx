"use client";

import { Icon } from "@/app/[locale]/components/icon";
import { IUserCarResponse, IUserProfile } from "@/services/user/interfaces";
import useCarStore from "@/shared/store/car/carStore";
import useUserStore from "@/shared/store/user/userStore";
import Image from "next/image";
import Link from "next/link";
import React, { use } from "react";
import { Comments } from "../../comments";
import { Loading } from "../../loading";
import { useTranslations } from "next-intl";

export const User = () => {
  const t = useTranslations("IndexPage");

  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [user, setUser] = React.useState<IUserProfile>();
  const [loading, setLoading] = React.useState<boolean>(true);
  const getUser = useUserStore((state) => state.getUser);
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
  React.useEffect(() => {
    getUser().then((user) => setUser(user));
  }, [getUser]);
  React.useEffect(() => {
    if (user?.first_name) {
      setLoading(false);
    }
  }, [user?.first_name]);
  return (
    <div className="w-full flex  h-[calc(120vh-24vh)] lg:h-full flex-col gap-3 h-full bg-white rounded-3xl py-8 px-3 lg:px-7">
      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="w-full   border-b pb-5 border-[--gray-50]">
            <div className="flex w-full items-center gap-x-6  lg:mt-0">
              <Image
                src={user?.avatar || "/user-avatar.svg"}
                alt={user?.first_name || ""}
                width={80}
                height={80}
                className="w-[100px] h-[100px] rounded-full border"
              />
              <div className="flex flex-col ">
                <h3 className="text-[26px] flex items-center  gap-2 font-semibold">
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
              <div className="flex gap-x-2 items-center ">
                <Icon type="star-fill" color="#FFBF3C" className="w-6 h-6" />
                <div className="flex text-[22px] gap-1 text-[--gray-150]">
                  <span className="font-bold text-black">5.0 </span> {t("fr")}{" "}
                  5.0
                </div>
              </div>
              {isOpen ? (
                <div className="w-full flex flex-col items-center justify-center">
                  <div className="w-[70%] ">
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
