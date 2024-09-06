"use client";
import { Icon } from "@/app/[locale]/components/icon";
import { IPopularRoutes } from "@/services/trips/interfaces";
import useTripsStore from "@/shared/store/trips/tripsStore";
import { Container } from "@/shared/ui/container";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import React from "react";

export const Footer = () => {
  const locale = useLocale();
  const t = useTranslations("IndexPage");
  const [routes, setRoutes] = React.useState<IPopularRoutes[]>([]);
  const getRoutes = useTripsStore((state) => state.getPopularRoutes);

  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };
  React.useEffect(() => {
    getRoutes().then((res) => setRoutes(res));
  }, [getRoutes]);
  return (
    <div className="w-full absolute justify-center  bottom-0 hidden lg:flex flex-col py-12 max-h-[55%]  lg:max-h-[55%] xl:min-h-[55%] bg-white ">
      <Container>
        <div className="flex items-start justify-between w-full h-full">
          <div className="flex text-black flex-col w-[30%] gap-5">
            <Image
              src="/yollogo.png"
              alt="logo"
              className="2xl:w-[180px] w-[150px] "
              width={180}
              height={180}
            />
            <p className="">{t("ForPassengers")}</p>
            <p className="">{t("ForDrivers")}</p>
            <p className="">{t("UserAgreement")}</p>
            <Link href={`/${locale}/terms-of-use`} className="">
              {t("PrivacyPolicy")}
            </Link>
            <Link href={`/${locale}/feedback`} className="">
              {t("Feedback")}
            </Link>
          </div>
          <div className="flex text-black flex-col  w-[30%] gap-5">
            <h1 className="xl:text-[18px] 2xl:text-[26px] font-semibold mb-2">
              {t("PopularRoutes")}
            </h1>
            {routes.map((route) => {
              return (
                <Link
                  href={`/${locale}/search/trips?fn=${
                    route.from_city.name
                  }&from_cityId=${route.from_city.id}&tn=${
                    route.to_city.name
                  }&to_cityId=${
                    route.to_city.id
                  }&db=${getCurrentDate()}&seats=1`}
                  key={route.trip_count}
                  className=""
                >
                  {route.from_city.name} - {route.to_city.name}
                </Link>
              );
            })}
          </div>
          <div className="flex  text-black flex-col w-[30%] gap-5">
            <h1 className="xl:text-[18px] 2xl:text-[26px] font-semibold">
              {t("DownloadApp")}
            </h1>
            <Image
              src="/rectab.png"
              alt="qr"
              width={120}
              height={120}
              className="w-[150px] xl:w-[180px] mt-4"
            />
          </div>
        </div>
        <div className="flex flex-col gap-3 w-full items-center justify-center">
          <p className="text-center mt-10">
            Lorem ipsum dolor sit, amet consectetur adipisicing elit. Totam
            aliquam vero corporis placeat, dolore alias quam excepturi eum
            exercitationem dicta nostrum vel, eligendi blanditiis provident
            sequi suscipit nobis. Minima, accusamus?
          </p>
          <span className="text-[18px] font-semibold  ">2024, Yolugry</span>
        </div>
      </Container>
    </div>
  );
};
