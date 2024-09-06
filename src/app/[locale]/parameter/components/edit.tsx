import { Icon } from "@/app/[locale]/components/icon";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";

export const EditAgain = () => {
  const t = useTranslations("IndexPage");
  const h = useTranslations("Header");
  const locale = useLocale();
  return (
    <div className="flex flex-col gap-2 bg-white rounded-xl p-2">
      <h1 className="text-[22px] font-semibold px-2">{h("Profile")}</h1>
      <Link
        href={`/${locale}/user/edit`}
        className="w-full flex items-center justify-between bg-white rounded-xl px-2 py-2"
      >
        <div className="flex items-center gap-3">
          <p className="text-[18px] ">{t("EditProfile")}</p>
        </div>
        <Icon type="arrow-right" className="w-8 h-8" color="#000" />
      </Link>
      <Link
        href={`/${locale}/user/car`}
        className="w-full flex items-center justify-between bg-white rounded-xl px-2 py-2"
      >
        <div className="flex items-center gap-3">
          <p className="text-[18px] ">{t("Car")}</p>
        </div>
        <Icon type="arrow-right" className="w-8 h-8" color="#000" />
      </Link>
    </div>
  );
};
