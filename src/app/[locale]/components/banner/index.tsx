import { Container } from "@/shared/ui/container";
import Link from "next/link";
import React from "react";
import { Icon } from "../icon";
import { MainSearch } from "../main-search";
import { useTranslations } from "next-intl";

export const Banner = () => {
  const t = useTranslations("IndexPage");
  return (
    <section className="w-full  flex flex-col bg-[#F6A643]  h-[250px]  md:h-[45%]  lg:px-0">
      <Container>
        <div className="w-full  flex flex-col  lg:px-0 gap-y-1 md:gap-y-5 md:items-center font-semibold  justify-center text-white mt-3 lg:mt-[50px]">
          <h1 className="xl:text-[40px] 2xl:text-[46px] md:text-[36px] text-center hidden md:flex ">
            {t("TripsWithCompanions")}
          </h1>
          <p className="text-[22px] hidden md:flex">{t("WhereAreYouGoing")}</p>
          <Link className="flex self-end md:hidden" href="">
            <Icon type="bell" color="white" className="w-6 h-6" />
          </Link>
          <p className="text-[26px] md:hidden text-center ">
            {t("ShareTripWithCompanions")}
          </p>
        </div>
        <MainSearch className="" />
      </Container>
    </section>
  );
};
