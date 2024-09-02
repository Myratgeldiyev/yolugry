"use client";
import { Button } from "@/app/[locale]/components/button";
import { IDriverRequest } from "@/services/driver-trip/interfaces";
import useDriverStore from "@/shared/store/driver-trip/driverTripsStore";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { Suspense } from "react";

export const Notifications = () => {
  const [isRegistered, setIsRegistered] = React.useState<boolean>(false);

  const [requests, setRequests] = React.useState<IDriverRequest[]>([]);
  const [notfound, setNotFound] = React.useState<boolean>(false);
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "";
  const getBookReq = useDriverStore((state) => state.getDriverBookReqs);
  const acceptReq = useDriverStore((state) => state.acceptTrip);
  const declineReq = useDriverStore((state) => state.declineTrip);
  const handleAccept = (req: string) => {
    acceptReq(req, id);
  };
  const handleDecline = (req: string) => {
    declineReq(req, id);
  };
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const registered = localStorage.getItem("isRegistered") || "";
      if (registered === "true") {
        setIsRegistered(true);
      } else if (registered === "false") {
        setIsRegistered(false);
      } else {
        setIsRegistered(false);
      }
    }
  }, []);

  React.useEffect(() => {
    getBookReq(id).then((requests) => setRequests(requests));
    if (requests.length === 0) {
      setNotFound(true);
    }
  }, [getBookReq, id, requests.length]);
  return (
    <Suspense>
      <div className="flex flex-col lg:bg-white p-2 lg:p-8 rounded-3xl lg:shadow-lg h-[calc(100vh-30vh)] w-full gap-5">
        <h1 className="text-[26px] lg:text-[36px] font-semibold">
          Уведомления
        </h1>

        <div className="flex flex-col w-full gap-3">
          <div className="flex gap-2 items-center">
            <Image
              src="/user-avatar.svg"
              alt="user"
              width={80}
              height={80}
              className="w-[60px] h-[60px] rounded-full"
            />
          </div>
        </div>
        <table>
          <tbody>
            {requests.map((request) => {
              return (
                <tr
                  key={request.id}
                  className="border-b hover:border-none hover:rounded-2xl transition-all duration-200 hover:bg-[--gray-50] flex items-center"
                >
                  <th
                    scope="row"
                    className="px-6 py-4 font-medium whitespace-nowrap "
                  >
                    <Image
                      src={request.user.avatar || "/user-avatar.svg"}
                      width={50}
                      height={50}
                      alt={request.user.first_name}
                      className="rounded-full w-11 h-11"
                    />
                  </th>
                  <td className="px-6 py-4">{request.user.first_name}</td>
                  <td className="px-6 py-4 flex items-center gap-x-3">
                    <Button
                      title="Reject"
                      className="border !border-[--brand-100] !text-[--brand-100] !py-0 !text-[14px] !h-7"
                      onClick={() => handleAccept(request.id)}
                    />
                    <Button
                      title="Allow"
                      className="bg-[--brand-100] !py-0 !text-[14px] !h-7"
                      onClick={() => handleDecline(request.id)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Suspense>
  );
};
