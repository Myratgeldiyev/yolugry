"use client";

import { Button } from "@/app/[locale]/components/button";
import { Icon } from "@/app/[locale]/components/icon";
import { IUserProfile } from "@/services/user/interfaces";
import useUserStore from "@/shared/store/user/userStore";
import Image from "next/image";
import React, { use } from "react";
import { AddPhoto } from "./add-photo";
import Link from "next/link";
import { Loading } from "./loading";
import { useTranslations } from "next-intl";

export const EditUser = () => {
  const t = useTranslations("IndexPage");

  const [user, setUser] = React.useState<IUserProfile>();
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [disabled, setDisabled] = React.useState<boolean>(true);
  const [name, setName] = React.useState<string>("");
  const [last, setlast] = React.useState<string>("");
  const [birth, setbirth] = React.useState<string>("");
  const updateUserPartially = useUserStore(
    (state) => state.updateUserPartially
  );
  console.log(name);
  const getUser = useUserStore((state) => state.getUser);
  const saveNewValue = async () => {
    const formData = new FormData();
    formData.append("first_name", name);
    formData.append("last_name", last);
    formData.append("birthday", birth);
    setLoading(true);
    try {
      await updateUserPartially(formData);
      setLoading(false);
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, "");
    if (input.length > 2) input = input.replace(/^(\d{2})(\d)/, "$1/$2");
    if (input.length > 5)
      input = input.replace(/^(\d{2})\/(\d{2})(\d+)/, "$1/$2/$3");
    if (input.length > 10) input = input.slice(0, 10);
    setbirth(input);
    setDisabled(false);
  };
  const dateChange = (e: string) => {
    let input = e.replace(/\D/g, "");
    if (input.length > 2) input = input.replace(/^(\d{2})(\d)/, "$1/$2");
    if (input.length > 5)
      input = input.replace(/^(\d{2})\/(\d{2})(\d+)/, "$1/$2/$3");
    if (input.length > 10) input = input.slice(0, 10);
    setbirth(input);
    setDisabled(false);
  };

  const handleDiscard = () => {
    setName("");
    setlast("");
    setbirth("");
  };
  React.useEffect(() => {
    getUser().then((user) => {
      setUser(user), setName(user.first_name), setlast(user.last_name);
      setbirth(user.birth_date);
    });
  }, [getUser]);
  React.useEffect(() => {
    if (user?.first_name) {
      setLoading(false);
    }
  }, [user?.first_name]);
  return (
    <div className="w-full h-full flex flex-col  gap-y-2 bg-white rounded-3xl py-8 px-3 shadow-md lg:px-7">
      {loading ? (
        <Loading />
      ) : (
        <>
          <h1 className="text-[24px] lg:text-[28px] text-center lg:text-start lg:text-[36px] font-semibold ">
            Редактировать профиль
          </h1>
          <div className="flex flex-col gap-2 items-center w-full">
            <div className="relative flex flex-col justify-center mt-2 mb-5">
              <Image
                src={user?.avatar || "/user-avatar.svg"}
                alt="user"
                width={120}
                height={120}
                className="w-[160px] h-[160px] lg:w-[210px] lg:h-[210px] rounded-full border "
              />
              <Button
                title="Добавить"
                className="w-[130px] border !border-[--gray-50] !absolute bottom-[-20px] right-4 lg:right-10 bg-white font-semibold h-[50px] text-[16px] lg:text-[18px] !text-black shadow-md !rounded-2xl"
                icon={<Icon type="camera" className="" color="#000" />}
                onClick={() => setIsOpen(true)}
              />
            </div>
            <p className="text-[22px] font-semibold mt-5">{user?.phone}</p>

            <div className="flex flex-col gap-3 w-full ">
              <div className="w-full flex flex-col gap-2">
                <label className="font-medium pl-3">
                  {t("Name")}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  value={name}
                  type="text"
                  onChange={(e) => {
                    setName(e.target.value), setDisabled(false);
                  }}
                  className="rounded-2xl outline-none bg-transparent focus:border-[--brand-100] placeholder:text-black w-full py-3 border-[#AAAAAA] px-5 text-[18px] font-semibold border"
                />
              </div>
              <div className="w-full flex flex-col gap-2">
                <label className="font-medium pl-3"> {t("LastName")}</label>
                <input
                  required
                  value={last}
                  type="text"
                  onChange={(e) => {
                    setlast(e.target.value), setDisabled(false);
                  }}
                  className="rounded-2xl outline-none bg-transparent focus:border-[--brand-100] placeholder:text-black w-full py-3 border-[#AAAAAA] px-5 text-[18px] font-semibold border"
                />
              </div>
              <div className="w-full flex flex-col gap-2">
                <label className="font-medium pl-3">
                  {t("BirthDate")} <span className="text-red-500">*</span>
                </label>
                <input
                  value={birth}
                  required
                  onChange={handleDateChange}
                  type="text"
                  className="rounded-2xl outline-none bg-transparent focus:border-[--brand-100] placeholder:text-black w-full py-3 border-[#AAAAAA] px-5 text-[18px] font-semibold border"
                />
              </div>
              <div className="flex items-center gap-3 mt-5">
                <Button
                  title={t("DeleteAccount")}
                  className="w-full h-[50px] !border !border-gray-400 !rounded-xl !text-[--black-100] text-[16px]  font-medium"
                  onClick={handleDiscard}
                />

                <Button
                  title={t("SaveChanges")}
                  className="w-full !rounded-xl h-[50px] bg-[--black-100]  text-[16px] "
                  onClick={saveNewValue}
                  // disabled={disabled}
                  isLoading={loading}
                />
              </div>
            </div>
            {isOpen && <AddPhoto setIsOpen={setIsOpen} img={user?.avatar} />}
          </div>
        </>
      )}
    </div>
  );
};
