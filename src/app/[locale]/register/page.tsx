"use client";
import { Button } from "@/app/[locale]/components/button";
import { Loading } from "@/app/[locale]/components/loading";
import {
  getAccessToken,
  setAccessToken,
  setRefreshToken,
} from "@/shared/lib/cookies/token";
import useAuthStore from "@/shared/store/auth/authStore";
import clsx from "clsx";
import { useRouter } from "next/navigation";
import React, { useRef } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { FillInformation } from "./components/filInformation";
import { Icon } from "../components/icon";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";

interface FormProps {
  phone: string;
}

export default function RegisterPage() {
  const t = useTranslations("IndexPage");
  const accessToken = getAccessToken();
  const { register, handleSubmit, resetField } = useForm<FormProps>();
  const [isFocussable, setIsFoccusable] = React.useState<boolean>(false);
  const [uniqueId, setUniqueId] = React.useState<string | null>(null);
  const [isVerified, setIsVerified] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);
  const [openSubmit, setOpenSubmit] = React.useState<boolean>(false);
  const [phoneNo, setPhoneNo] = React.useState<string>("");
  const router = useRouter();
  const [smsNumber, setSmsNumber] = React.useState<string>("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = React.useState<boolean>(false);
  const sendPhoneNumber = useAuthStore((state) => state.sendPhoneNumber);
  const checkVerification = useAuthStore((state) => state.checkVerification);
  const handleClickOutside = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest(".input")) {
      setIsFoccusable(false);
    }
  };

  const onLogin = async (phone: string) => {
    try {
      const formattedPhone = `+993${phoneNo}`;
      const res = await sendPhoneNumber(formattedPhone);

      setUniqueId(res?.unique_id);
      startChecking(res?.unique_id);
      setSmsNumber(res?.verification_number);
      setLoading(true);
      console.log(res?.unique_id);
      resetField("phone");
    } catch (error) {
      console.error(error);

      setError("Please write correctly");
    }
  };
  const startChecking = (unique_id: string) => {
    const interval = setInterval(async () => {
      try {
        const res = await checkVerification(unique_id);
        setLoading(true);

        if (res.access) {
          clearInterval(interval);
          setAccessToken(res.access);
          setRefreshToken(res.refresh);
          setIsVerified(true);
          localStorage.setItem("accessToken", JSON.stringify(res.access));
          localStorage.setItem("refreshToken", JSON.stringify(res.refresh));
          setError(null);
          setLoading(false);

          if (res.is_new_user === false) {
            window.location.href = "/";
          }
        }
      } catch (error) {
        console.error("Error during verification check:", error);
        if (error instanceof Error) {
          setError(error.message || "Введите корректный номер телефона.");
        } else {
          setError("Введите корректный номер телефона.");
        }
      }
    }, 3000);
  };

  const onSubmit: SubmitHandler<FormProps> = ({ phone }) => {
    if (!error) {
      onLogin(phone);
    }
  };

  React.useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);
  React.useEffect(() => {
    if (accessToken) {
      router.replace("/");
    }
  }, [accessToken]);
  return (
    <>
      {!isVerified ? (
        <form
          className="min-h-[calc(100vh-15vh)] md:min-h-[calc(100vh-10vh)] flex flex-col justify-center items-center pt-[100px] px-3 lg:px-0"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="flex flex-col justify-center items-center md:bg-[url('/patternssetka.png')] bg-no-repeat bg-center  w-full h-[40%]">
            <div className="flex shadow-lg max-w-[600px] rounded-3xl flex-col w-full lg:w-[45%] xl:w-[27%]  py-5 px-8 justify-center items-center bg-white">
              {!loading ? (
                <>
                  <div className="flex flex-col border-b pb-5 w-full  items-center">
                    <Image
                      src="/login/register.svg"
                      alt="user"
                      className="w-[80px] rounded-full border"
                      width={80}
                      height={80}
                    />
                    <h1
                      className={clsx(
                        " text-center text-[22px] lg:text-[26px] font-semibold",
                        { "w-[50%] text-[22px]": loading }
                      )}
                    >
                      {t("Login")}
                    </h1>
                    <p className=" lg:text-[16px]  flex w-full items-center justify-center text-center text-gray-600">
                      {t("EnterPhoneNumber")}
                    </p>
                  </div>
                </>
              ) : (
                <div className="flex flex-col border-b pb-5 w-full  items-center">
                  <Image
                    src="/login/messages.svg"
                    alt="user"
                    className="w-[80px] rounded-full border"
                    width={80}
                    height={80}
                  />
                  <h1
                    className={clsx(
                      " text-center  w-full mt-5 text-[18px] font-semibold",
                      { "text-[18px]": loading }
                    )}
                  >
                    {t("SendSMS")}
                    <span className="text-[--brand-100]">{smsNumber}</span>
                  </h1>
                  <p className="  text-center text-gray-600">
                    {t("WaitForVerification")}
                  </p>
                </div>
              )}
              {!loading && (
                <div className="flex flex-col w-full mt-5">
                  <span className="font-medium">{t("PhoneNumber")}</span>
                  <div
                    className={clsx(
                      "flex border items-center  w-full mt-2  rounded-2xl transition-all duration-100 input",
                      {
                        "border-2 ": isFocussable,
                      }
                    )}
                    onClick={() => setIsFoccusable(true)}
                  >
                    <div className="w-11 h-11 flex items-center pl-3">
                      <Image
                        src="/flag.svg"
                        alt="flag"
                        width={30}
                        height={30}
                        className=""
                      />
                    </div>
                    <span className="text-[16px] ml-2 lg:text-[20px] border-r pr-2">
                      +993
                    </span>
                    <input
                      {...register("phone")}
                      ref={inputRef}
                      onChange={(e) => setPhoneNo(e.target.value)}
                      type="text"
                      maxLength={8}
                      placeholder="xx-xx-xx-xx"
                      className="bg-transparent text-[16px] lg:text-[20px] pl-1 outline-none w-full rounded-tr-2xl rounded-br-2xl"
                    />
                  </div>
                  {error ? (
                    <div className="flex items-center gap-1 text-red-500 text-[12px] mt-2">
                      <Icon
                        type="error-warning"
                        color="#EF4444"
                        className="w-4 h-4"
                      />
                      {error}
                    </div>
                  ) : (
                    ""
                  )}
                </div>
              )}
              {!loading && (
                <Button
                  type="submit"
                  title={t("Send")}
                  className="w-full text-[20px] !rounded-lg bg-[--black-100] border-none !rounded-[42px] py-4 xlg:py-2 self-center hover:brightness-50 transition-all duration-200 ease-in-out overflow-hidden mt-10"
                />
              )}

              {loading && (
                <div className="flex flex-col gap-y-4 items-center justify-center">
                  <Loading className=" !min-h-[80px]" />
                </div>
              )}
              {isVerified && <p>{t("VerificationAllowed")}</p>}
            </div>
          </div>
        </form>
      ) : (
        <FillInformation />
      )}
    </>
  );
}
