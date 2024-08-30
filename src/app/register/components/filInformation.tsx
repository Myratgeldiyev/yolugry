import { Button } from "@/app/components/button";
import {
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  removeAccessToken,
  removeRefreshToken,
} from "@/shared/lib/cookies/token";
import { setInformation } from "@/shared/lib/localStorage/information";
import useAuthStore from "@/shared/store/auth/authStore";
import useUserStore from "@/shared/store/user/userStore";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useRef } from "react";
import { SubmitHandler, useForm } from "react-hook-form";

interface FormProps {
  firstName: string;
  lastName: string;
  date: string;
  avatar: FileList;
}

export const FillInformation = () => {
  const [loading, setLoading] = React.useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
  const { register, handleSubmit, setValue } = useForm<FormProps>();
  const router = useRouter();
  const updateUser = useUserStore((state) => state.updateUser);
  const refreshAccessToken = useAuthStore((state) => state.sendRefreshToken);

  const handleChooseFile = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        setSelectedImage(reader.result as string);
      };
      setValue("avatar", files);
    }
  };

  const onSubmit: SubmitHandler<FormProps> = async ({
    firstName,
    lastName,
    date,
    avatar,
  }) => {
    setLoading(true);
    try {
      let accessToken = getAccessToken();
      let refreshToken = getRefreshToken();

      // if (!accessToken && refreshToken) {
      //   const refreshResponse = await refreshAccessToken(refreshToken);
      //   if (refreshResponse && "accessToken" in refreshResponse) {
      //     accessToken = refreshResponse.accessToken;
      //     setAccessToken(accessToken); //
      //   } else {
      //     removeAccessToken();
      //     removeRefreshToken();
      //     throw new Error(
      //       "Failed to refresh access token. Please log in again."
      //     );
      //   }
      // }

      if (!accessToken) {
        throw new Error("Access token is missing");
      }

      const formData = new FormData();
      formData.append("first_name", firstName);
      formData.append("last_name", lastName);
      formData.append("birth_date", date);
      if (avatar && avatar.length > 0) {
        formData.append("avatar", avatar[0]);
      }

      await updateUser(formData);

      const formDataObject = {
        first_name: firstName,
        last_name: lastName,
        birth_date: date,
      };
      setInformation(JSON.stringify(formDataObject));
      router.replace("/");
      router.refresh();
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen flex px-3 xl:px-0 flex-col items-center justify-center lg:pt-[100px] w-full">
      <div className="flex flex-col w-full h-full items-center justify-center ">
        <div className="flex flex-col lg:w-[35%] w-full bg-white p-4 lg:p-8 rounded-3xl">
          <h1 className="text-black border-b pb-5 text-center text-[28px] xl:text-[36px] font-semibold">
            Fill your information
          </h1>
          <form
            className="flex flex-col w-full "
            onSubmit={handleSubmit(onSubmit)}
          >
            <div className="flex gap-x-5 mt-5 items-center justify-center">
              {selectedImage ? (
                <Image
                  src={selectedImage}
                  alt="Selected Image"
                  width={100}
                  height={100}
                  className="rounded-full border w-[80px] h-[80px] xl:w-[100px] xl:h-[100px]"
                />
              ) : (
                <div className="rounded-full border bg-gray-200 flex items-center justify-center w-[80px] h-[80px] xl:w-[100px] xl:h-[100px] text-[12px]">
                  No Image
                </div>
              )}
              <input
                {...register("avatar")}
                ref={inputRef}
                type="file"
                className="hidden"
                onChange={handleFileChange}
                accept="image/*"
              />
              <Button
                title="Upload your image"
                className="bg-[--orange-50] !rounded-xl border-none"
                onClick={handleChooseFile}
              />
            </div>
            <div className="flex flex-col gap-y-6 w-full mt-3 xl:mt-0">
              <div className="flex flex-col gap-y-2 w-full">
                <label className=" font-semibold" htmlFor="firstName">
                  First name
                </label>
                <input
                  {...register("firstName")}
                  type="text"
                  placeholder="Your name"
                  className="w-full rounded-lg outline-none bg-transparent pl-2 focus:border-[--orange-50] focus:border border py-3"
                />
              </div>
              <div className="flex flex-col gap-y-2 w-full">
                <label className=" font-semibold" htmlFor="lastName">
                  Last name
                </label>
                <input
                  placeholder="Your surname"
                  {...register("lastName")}
                  type="text"
                  className="w-full rounded-lg outline-none bg-transparent pl-2 focus:border-[--orange-50] focus:border border py-3"
                />
              </div>
              <div className="flex flex-col gap-y-2 w-full">
                <label className=" font-semibold" htmlFor="date">
                  Birth date
                </label>
                <input
                  {...register("date")}
                  type="date"
                  placeholder="DD/MM/YY"
                  className="w-full rounded-lg outline-none bg-transparent pl-2 focus:border-[--orange-50] focus:border border py-3"
                />
              </div>
              <Button
                type="submit"
                title="Next"
                className="bg-[--black-100] !rounded-xl border-none w-full sm:w-[250px] sm:self-center xl:w-full"
              />
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
