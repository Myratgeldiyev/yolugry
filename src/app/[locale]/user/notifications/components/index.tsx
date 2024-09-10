"use client";
import { Button } from "@/app/[locale]/components/button";
import { Icon } from "@/app/[locale]/components/icon";
import { IDriverRequest } from "@/services/driver-trip/interfaces";
import { getNotifications } from "@/services/notifications/api";
import { INotifications } from "@/services/notifications/interfaces";
import useDriverStore from "@/shared/store/driver-trip/driverTripsStore";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense } from "react";
import toast from "react-hot-toast";

export const Notifications = () => {
  const [isRegistered, setIsRegistered] = React.useState<boolean>(false);
  const [notification, setNotification] = React.useState<INotifications[]>([]);
  const [requests, setRequests] = React.useState<IDriverRequest[]>([]);
  const [notfound, setNotFound] = React.useState<boolean>(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "";
  const getBookReq = useDriverStore((state) => state.getDriverBookReqs);

  const acceptReq = useDriverStore((state) => state.acceptTrip);
  const declineReq = useDriverStore((state) => state.declineTrip);
  const handleAccept = (req: string) => {
    try {
      acceptReq(req, id);
      toast.success("Request is accepted");
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    }
  };
  const handleDecline = (req: string) => {
    try {
      declineReq(req, id);
      toast.success("Request is accepted");
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    }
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

  React.useEffect(() => {
    getNotifications().then((res) => {
      setNotification(res), console.log(res);
    });
  }, [getNotifications]);

  return (
    <Suspense>
      <div className="flex flex-col lg:bg-white p-2 lg:p-8 rounded-3xl overflow-y-scroll lg:shadow-lg h-[calc(100vh-30vh)] w-full gap-5">
        <h1 className="text-[26px] lg:text-[36px] font-semibold">
          Уведомления
        </h1>

        {/* <div className="flex flex-col w-full gap-3">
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
        </table> */}

        <div className="flex flex-col w-full gap-3 ">
          {notification?.map((item) => {
            return (
              <>
                {item?.book_request ? (
                  // Eğer book_request varsa butonları göster
                  <div
                    className="flex w-full justify-between border-b pb-5"
                    key={item?.id}
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-center gap-3">
                        <span className="w-4 h-4 rounded-full bg-[#38C793]" />
                        <h3 className="text-[--black-100] font-semibold">
                          {item.passenger?.user.first_name} спросить у вас
                          разрешение на поездку
                        </h3>
                      </div>
                      <p className="text-[#525866] ml-7 flex items-center gap-1">
                        Поездка на
                        <span className="font-bold">
                          {item?.from_city.name}-{item?.to_city.name},{" "}
                          {new Date(item?.time).toLocaleDateString()}
                        </span>
                      </p>
                      <div className="flex items-center gap-2 mt-2 ml-7">
                        <Button
                          className="!border-[#E2E4E9] font-semibold !text-[14px] w-[100px] !h-[30px] !rounded-xl !text-[--black-100] border"
                          title="Reject"
                          onClick={() =>
                            handleDecline(
                              item.book_request?.id.toString() || ""
                            )
                          }
                        />
                        <Button
                          className="font-semibold !text-[14px] w-[100px] !h-[30px] !rounded-xl bg-[--orange-50]"
                          title="Accept"
                          onClick={() =>
                            handleAccept(item.book_request?.id.toString() || "")
                          }
                        />
                      </div>
                    </div>
                    <div className="flex self-end items-center gap-1">
                      <Icon type="req-calendar" color="#868C98" />
                      <p className="text-[#868C98] text-[12px]">
                        {new Date(item?.time).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ) : (
                  // Eğer book_request null ise butonsuz yapı göster
                  <div
                    className="flex w-full justify-between border-b pb-5"
                    key={item?.id}
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-center gap-3">
                        <span className="w-4 h-4 rounded-full bg-[#38C793]" />
                        <h3 className="text-[--black-100] font-semibold">
                          {item.passenger?.user.first_name}{" "}
                          <span className="lowercase">{item.message}</span>
                        </h3>
                      </div>
                      <p className="text-[#525866] ml-7 flex items-center gap-1">
                        <span className="font-bold">
                          {item?.from_city.name}-{item?.to_city.name},{" "}
                          {new Date(item?.time).toLocaleDateString()}
                        </span>
                      </p>
                    </div>
                    <div className="flex self-end items-center gap-1">
                      <Icon type="req-calendar" color="#868C98" />
                      <p className="text-[#868C98] text-[12px]">
                        {new Date(item?.time).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}
              </>
            );
          })}
        </div>
      </div>
    </Suspense>
  );
};
