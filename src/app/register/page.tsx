"use client";
import { Button } from "@/app/components/button";
import { Loading } from "@/app/components/loading";
import { setAccessToken, setRefreshToken } from "@/shared/lib/cookies/token";
import useAuthStore from "@/shared/store/auth/authStore";
import clsx from "clsx";
import { useRouter } from "next/navigation";
import React, { useRef } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { FillInformation } from "../../app/register/components/filInformation";
import { Icon } from "../components/icon";
import Image from "next/image";
import Link from "next/link";

interface FormProps {
  phone: string;
}

export default function RegisterPage() {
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
      setError("Phone number submission failed");
    }
  };

  const startChecking = (unique_id: string) => {
    const interval = setInterval(async () => {
      try {
        const res = await checkVerification(unique_id);
        setLoading(true);
        if (res.is_new_user === false) {
          clearInterval(interval);
          setAccessToken(res?.access);
          setRefreshToken(res?.refresh);
          setIsVerified(true);
          localStorage.setItem("accessToken", JSON.stringify(res?.access));
          localStorage.setItem("refreshToken", JSON.stringify(res?.refresh));
          router.push("/");
          setLoading(false);
        } else if (res.access && res.is_new_user === true) {
          clearInterval(interval);
          setAccessToken(res?.access);
          setRefreshToken(res?.refresh);
          setIsVerified(true);
          localStorage.setItem("accessToken", JSON.stringify(res?.access));
          localStorage.setItem("refreshToken", JSON.stringify(res?.refresh));
          setLoading(false);
        }
      } catch (error) {
        console.error("Error during verification check:", error);
        setError("Error during verification check");
      }
    }, 3000);
  };

  const onSubmit: SubmitHandler<FormProps> = ({ phone }) => {
    if (!error) {
      onLogin(phone);
    }
  };
  const handleBack = () => {
    router.back();
  };

  React.useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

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
                      src="/Custom Icon.png"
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
                      Вход
                    </h1>
                    <p className=" lg:text-[16px] text-gray-600">
                      Введите номер телефона
                    </p>
                  </div>
                </>
              ) : (
                <div className="flex flex-col border-b pb-5 w-full  items-center">
                  <Image
                    src="/messages.png"
                    alt="user"
                    className="w-[80px] rounded-full border"
                    width={80}
                    height={80}
                  />
                  <h1
                    className={clsx(
                      " text-center text-[22px] mt-5 lg:text-[22px] font-semibold",
                      { "w-[95%] text-[22px]": loading }
                    )}
                  >
                    Please send sms to this number{" "}
                    <span className="text-[--brand-100]">{smsNumber}</span>
                  </h1>
                  <p className=" lg:text-[16px] text-gray-600">
                    Please wait until registration is verified
                  </p>
                </div>
              )}
              {!loading && (
                <div className="flex flex-col w-full mt-5">
                  <span className="font-medium">Phone number</span>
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
                </div>
              )}
              {!loading && (
                <Button
                  type="submit"
                  title="Send"
                  className="w-full text-[20px] !rounded-lg bg-[--black-100] border-none !rounded-[42px] py-4 xlg:py-2 self-center hover:brightness-50 transition-all duration-200 ease-in-out overflow-hidden mt-10"
                />
              )}

              {loading && (
                <div className="flex flex-col gap-y-4 items-center justify-center">
                  <Loading className=" !min-h-[80px]" />
                </div>
              )}
              {isVerified && <p>Verification is allowed!</p>}
            </div>
          </div>
        </form>
      ) : (
        <FillInformation />
      )}
    </>
  );
}
