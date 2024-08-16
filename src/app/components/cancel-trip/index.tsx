import useClientTripStore from "@/shared/store/client-trip/ clientStore";
import { Button } from "../button";
import { Icon } from "../icon";
import React from "react";
import Image from "next/image";
interface P {
  setIsopen: (val: boolean) => void;
  id: string;
  user?: string;
  avatar?: string;
  from_city?: string;
  to_city?: string;
  date?: string;
}
export const CancelTrip = ({
  setIsopen,
  id,
  user,
  avatar,
  from_city,
  to_city,
  date,
}: P) => {
  const cancel = useClientTripStore((state) => state.cancelTrip);
  const [val, setVal] = React.useState<string>("");
  const [openModal, setOpenModal] = React.useState<boolean>(false);
  const [active, setActive] = React.useState<boolean>(false);
  const cancelTrip = useClientTripStore((state) => state.cancelTrip);

  const handleChange = (e: string) => {
    if (e.length <= 0) {
      setActive(false);
    } else if (e.length >= 0) {
      setActive(true);
    }
  };
  const handleSend = () => {
    const data = new FormData();
    data.append("cancel_text", val);
    cancelTrip(id, data);
    setIsopen(false);
  };
  return (
    <div className="absolute w-full flex flex-col justify-between h-full z-10  bg-white pb-[150px]">
      <div className="w-full flex-col">
        <div className="flex w-full items-center justify-between border-b pb-3 w-full">
          <div className="flex items-center gap-3 ">
            <Button
              className="!self-start w-7 h-8 "
              icon={<Icon type="narrow-right" className="rotate-180 w-6 h-8" />}
              onClick={() => setIsopen(false)}
            />
            <Image
              src={avatar || "/user-avatar.svg"}
              alt="user"
              width={80}
              height={80}
              className="w-[50px] h-[50px] rounded-full"
            />
            <h3 className="text-[20px] font-semibold">{user}</h3>
          </div>
        </div>
        <div className="flex flex-col w-full mt-3 border-b pb-3 w-full">
          <p className="text-[18px] font-semibold">
            {from_city} - {to_city}
          </p>
          <span className="text-[--gray-150]">{date}</span>
        </div>
      </div>
      <div className="flex w-full rounded-xl px-2 py-1 bg-[#ECECEC] justify-between">
        <input
          value={val}
          type="text"
          className="bg-transparent px-3 w-full outline-none border-none text-[16px]"
          placeholder="Send a sms"
          onChange={(e) => {
            handleChange(e.target.value), setVal(e.target.value);
          }}
        />
        <Button
          icon={
            <Icon
              type="send"
              className="w-6 h-6"
              color={active ? "#000" : "#B4B4B6"}
            />
          }
          onClick={handleSend}
        />
      </div>
    </div>
  );
};
