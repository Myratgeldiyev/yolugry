import { Icon } from "@/app/[locale]/components/icon";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";

export const ChooseRole = () => {
  const t = useTranslations("IndexPage");
  const locale = useLocale();
  return (
    <div className="w-full max-w-[400px]  lg:max-w-[90%] 2xl:max-w-[80%] self-center items-center h-[calc(100vh-15vh)] lg:h-full flex lg:pt-20 gap-2 flex-col justify-between">
      <Link
        href={`/${locale}/add-driver-trip`}
        className="w-full h-[45%] relative cursor-pointer  md:p-12 flex flex-col gap-1 items-center justify-center"
      >
        <Image
          src="/trip-driver.svg"
          alt="trip-driver"
          width={200}
          height={200}
          className="md:w-[90%] sm:w-[80%] w-full"
        />
        <h1 className="text-[20px] font-semibold">{t("IAmADriver")}</h1>
        <p className="text-[16px] text-[--gray-150]">
          {t("IHaveAvailableSeats")}
        </p>
        <Icon
          type="arrow-right"
          className="w-8 h-8 absolute right-0 md:right-[60px]"
          color="#000"
        />
      </Link>
      <span className="bg-[#e3e3e3] mx-auto h-[4px] w-[90%]"></span>
      <div className="w-full h-[45%]  md:p-12 flex flex-col gap-1 items-center justify-center">
        <Image
          src="/trip-client.svg"
          alt="trip-client"
          width={200}
          height={200}
          className="md:w-[90%] sm:w-[80%] w-full"
        />
        <h1 className="text-[20px] font-semibold">{t("IAmAPassenger")}</h1>
        <p className="text-[16px] text-[--gray-150]">{t("ComingSoon")}</p>
      </div>
    </div>
  );
};
