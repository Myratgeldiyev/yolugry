import { useLocale } from "use-intl";
import { Icon } from "../../components/icon";
import React, { startTransition, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
interface P {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}
export const ChangeLanguage = ({ isOpen, setIsOpen }: P) => {
  const t = useTranslations("IndexPage");
  return (
    <>
      <div className="flex flex-col cursor-pointer w-full h-full">
        <div
          className="w-full flex items-center justify-between bg-white rounded-xl px-2 py-2"
          onClick={() => setIsOpen(true)}
        >
          <div className="flex items-center gap-3">
            <p className="text-[18px] ">{t("Language")}</p>
          </div>
          <Icon type="arrow-right" className="w-8 h-8" color="#000" />
        </div>
      </div>
      {isOpen && <LanguageModal setIsOpen={setIsOpen} />}
    </>
  );
};

interface L {
  setIsOpen: (isOpen: boolean) => void;
}

const LanguageModal = ({ setIsOpen }: L) => {
  const [tk, setTk] = React.useState<boolean>(false);
  const [ru, setRu] = React.useState<boolean>(false);
  const [en, setEn] = React.useState<boolean>(false);
  const [isPending, startTransition] = useTransition();
  const pathname = usePathname();
  const router = useRouter();

  const onSelectChange = (name: string) => {
    const nextLocale = name;

    const pathWithoutLocale = pathname.split("/").slice(2).join("/");

    startTransition(() => {
      router.replace(`/${nextLocale}/${pathWithoutLocale}`);
    });
    setIsOpen(false);
  };
  const locale = useLocale();

  React.useEffect(() => {
    if (locale === "tk") {
      setTk(true);
    } else if (locale === "en") {
      setEn(true);
    } else if (locale === "ru") {
      setRu(true);
    }
  }, [locale]);
  return (
    <div className="absolute transition-all duration-200 ease-in-out z-20  bg-black/25 bg-opacity-25  inset-0 left-0  w-full z-30 items-end justify-end  flex flex-col h-screen">
      <div className="bg-white rounded-tl-3xl gap-5 flex flex-col rounded-tr-3xl px-7 py-9 w-full h-[200px] ">
        <div
          className="flex items-center w-full gap-3 cursor-pointer justify-between"
          onClick={() => onSelectChange("tk")}
        >
          <p className="text-[18px] font-semibold">Turkmen</p>
          <Icon
            type={tk === true ? "select-circle" : "circle"}
            color="#f6a643"
            className="w-5 h-5"
          />
        </div>
        <div
          className="flex items-center w-full gap-3 cursor-pointer justify-between"
          onClick={() => onSelectChange("ru")}
        >
          <p className="text-[18px] font-semibold">Russian</p>
          <Icon
            type={ru === true ? "select-circle" : "circle"}
            color="#f6a643"
            className="w-5 h-5"
          />
        </div>
        <div
          className="flex items-center w-full gap-3 cursor-pointer justify-between"
          onClick={() => onSelectChange("en")}
        >
          <p className="text-[18px] font-semibold">English</p>
          <Icon
            type={en === true ? "select-circle" : "circle"}
            color="#f6a643"
            className="w-5 h-5"
          />
        </div>
      </div>
    </div>
  );
};
