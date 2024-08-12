import { Button } from "@/app/components/button";
import { Icon } from "@/app/components/icon";
import { SelectCheck } from "@/app/components/select-check";
import { SelectRadio } from "@/app/components/select-radio";
import clsx from "clsx";

const planlist = [
  { icon: "time", name: "Самые ранние поездки" },
  { icon: "database", name: "Самые дешевые поездки" },
  { icon: "walk", name: "Близко к месту отправления" },
  { icon: "walk", name: "Близко к месту прибытия" },
  { icon: "timer-sand", name: "Самые короткие поездки" },
];
const checkList = [
  { number: "9", name: "12:01-18:00" },
  { number: "3", name: "После 18:00" },
];
const facialaityList = [
  { number: "4", name: "Максимум двое сзади" },
  { number: "1", name: "Мгновенное бронирование" },
  { number: "4", name: "Можно курить" },
  { number: "3", name: "Можно с животными" },
];
interface P {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}
export const Sort = ({ setIsOpen, isOpen }: P) => {
  return (
    <section
      className={clsx(
        "absolute  top-20  left-0 xl:static w-full z-10 px-8 xl:px-0 xl:bg-transparent bg-white xl:w-[30%] flex flex-col h-[1300px] xl:h-auto ",
        { hidden: !isOpen }
      )}
    >
      <div className="flex flex-col w-full bg-white px-3 py-5 rounded-2xl">
        <Button
          icon={<Icon type="close" color="#01aff5" />}
          className="w-9 h-9 self-start xl:hidden "
          onClick={() => setIsOpen(false)}
        />
        <div className="w-full flex justify-between items-center px-3">
          <h3 className="text-[--green-200] font-semibold text-[22px] ">
            Sorting
          </h3>
        </div>
        <SelectRadio plans={planlist} />
      </div>
      <div className="flex flex-col w-full mt-5 bg-white px-3 py-5 rounded-2xl">
        <div className="w-full flex justify-between items-center px-3">
          <h3 className="text-[--green-200] font-semibold text-[22px] ">
            Going time
          </h3>
        </div>
        <SelectCheck plans={checkList} />
      </div>
    </section>
  );
};
