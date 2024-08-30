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
      <FillInformation />
    </>
  );
}
