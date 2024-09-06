import { useTranslations } from "next-intl";
import { Parameter } from "./components/parameter";

export default function ParameterPage() {
  const t = useTranslations("Header");
  return (
    <>
      <h1 className="text-[22px] font-semibold bg-white w-full py-3 px-4">
        {t("Profile")}
      </h1>
      <div className="w-full flex flex-col px-3 mt-5">
        <Parameter />
      </div>
    </>
  );
}
