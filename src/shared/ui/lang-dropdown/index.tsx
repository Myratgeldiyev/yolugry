import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { useLocale } from "next-intl";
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
        className="w-full px-2 py-1 text-white uppercase  rounded-xl transtion-all duration-200 easi-in-out  hover:bg-black/25 hover:bg-opacity-50 cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        {localActive}
      </p>

      {isOpen && (
        <div className=" bg-white absolute top-[60px] rounded-lg shadow-md left-0 flex flex-col ">
          <p
            onClick={() => onSelectChange("en")}
            className="w-full px-3 py-1 cursor-pointer
          "
          >
            EN
          </p>
          <p
            onClick={() => onSelectChange("tk")}
            className="w-full px-3 py-1 cursor-pointer
          "
          >
            TK
          </p>
          <p
            onClick={() => onSelectChange("ru")}
            className="w-full px-3 py-1 cursor-pointer
          "
          >
            RU
          </p>
        </div>
      )}
    </div>
  );
};
