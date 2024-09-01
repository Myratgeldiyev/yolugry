import Image from "next/image";
import { Button } from "../button";
import { Icon } from "../icon";
import useUserStore from "@/shared/store/user/userStore";
import React from "react";
import { IShowUser, IUserProfile } from "@/services/user/interfaces";
import useDriverStore from "@/shared/store/driver-trip/driverTripsStore";
import { useSearchParams } from "next/navigation";

interface P {
  setIsOpen: (val: boolean) => void;
  id: string;
  tripId: string;
}

export const DriverBookRequest = ({ setIsOpen, id, tripId }: P) => {
  const [user, setUser] = React.useState<IShowUser>();
  const getUserProfile = useUserStore((state) => state.getUserProfile);
  const searchParams = useSearchParams();
  const reqid = searchParams.get("id") || "";
  const acceptReq = useDriverStore((state) => state.acceptTrip);
  const declineReq = useDriverStore((state) => state.declineTrip);
  const handleAccept = () => {
    acceptReq(tripId, reqid);
    setIsOpen(false);
  };
  const handleDecline = () => {
    declineReq(tripId, reqid);
    setIsOpen(false);
  };
  React.useEffect(() => {
    getUserProfile(id).then((user) => setUser(user));
  }, [getUserProfile, id]);
  return (
    <div className="flex w-full flex-col">
      <Button
        className="!self-start mb-5 !pl-0"
        icon={
          <Icon
            type="narrow-right"
            className="rotate-180 w-9 h-9"
            color="#161616s"
          />
        }
        onClick={() => setIsOpen(false)}
      />
      <div className="flex items-center gap-5 justify-between">
        <div className="flex items-center gap-5">
          <Image
            src={user?.avatar || "/user-avatar.svg"}
            alt="user"
            className="w-[100px] h-[100px] rounded-full"
            width={100}
            height={100}
          />
          <div className="flex flex-col">
            <h3 className="text-[28px] font-semibold text-[--black-150]">
              {user?.first_name}
            </h3>
            <p className="text-[18px]">Age {user?.age}</p>
            <span className="text-[--gray-150]">+99363878793</span>
          </div>
        </div>
        <div className="flex  gap-3">
          <Button
            title="Reject"
            className="border !border-[--brand-100] !text-[--brand-100] !py-0 !text-[14px] !h-7"
            onClick={handleAccept}
          />
          <Button
            title="Allow"
            className="bg-[--brand-100] !py-0 !text-[14px] !h-7"
            onClick={handleDecline}
          />
        </div>
      </div>
    </div>
  );
};
