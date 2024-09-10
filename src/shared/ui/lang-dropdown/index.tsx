import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { useLocale } from "next-intl";
import { Icon } from "@/app/[locale]/components/icon";
import clsx from "clsx";
interface P {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}
export const LangDropDown = ({ isOpen, setIsOpen }: P) => {
  const [isPending, startTransition] = useTransition();
  const pathname = usePathname();
  const router = useRouter();
  const localActive = useLocale();
  const onSelectChange = (name: string) => {
    const nextLocale = name;

    const pathWithoutLocale = pathname.split("/").slice(2).join("/");

    startTransition(() => {
      router.replace(`/${nextLocale}/${pathWithoutLocale}`);
    });
  };
  return (
    <div className="flex flex-col  relative ">
      <p
        className="w-full px-2 py-1 text-white uppercase flex gap-2 items-center rounded-xl transtion-all duration-200 easi-in-out  hover:bg-black/25 hover:bg-opacity-50 cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Icon type="language" color="white" className="w-5 h-5" /> {localActive}
      </p>

      {isOpen && (
        <div className=" bg-white absolute top-[40px] px-1 rounded-lg py-2 shadow-md left-0 flex flex-col ">
          <p
            onClick={() => onSelectChange("en")}
            className={clsx(
              "w-full px-2 py-1 cursor-pointer flex items-center gap-2",
              { "bg-[#E4E4E4] rounded-md": localActive === "en" }
            )}
          >
            <Icon type="en-flag" className="" />
            ENG
          </p>
          <p
            onClick={() => onSelectChange("ru")}
            className={clsx(
              "w-full px-2 py-1 cursor-pointer flex items-center gap-2",
              { "bg-[#E4E4E4] rounded-md": localActive === "ru" }
            )}
          >
            <Icon type="ru-flag" className="" />
            RU
          </p>
          <p
            onClick={() => onSelectChange("tk")}
            className={clsx(
              "w-full px-2 py-1 cursor-pointer flex items-center gap-2",
              { "bg-[#E4E4E4] rounded-md": localActive === "tk" }
            )}
          >
            <Icon type="tm-flag" className="" />
            TKM
          </p>
        </div>
      )}
    </div>
  );
};
