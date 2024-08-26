"use client";

import Image from "next/image";
import { Button } from "../button";
import { Icon } from "../icon";
import useTripsStore from "@/shared/store/trips/tripsStore";
import React, { useState } from "react";
import { ITripResponse } from "@/services/trips/interfaces";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import useClientTripStore from "@/shared/store/client-trip/ clientStore";
import useDriverStore from "@/shared/store/driver-trip/driverTripsStore";
import { BaseSkeleton } from "@/shared/ui/loading-skeleton";
import { time } from "console";
import { IDriverRequest } from "@/services/driver-trip/interfaces";
import { DriverBookRequest } from "../driver-book-request";
import { SendReqModal } from "../send-req-modal";
import { CancelTrip } from "../cancel-trip";

export const TripInfo = () => {
  const [tripId, setTripId] = React.useState<string>("");
  const [userId, setUserId] = React.useState<string>("");
  const [isOpenShow, setIsOpenShow] = React.useState<boolean>(false);
  const [isOpenModal, setIsOpenModal] = React.useState<boolean>(false);
  const [isOpenMenu, setIsOpenMenu] = React.useState<boolean>(false);
  const [isOpenCancel, setIsOpenCancel] = React.useState<boolean>(false);
  const [trip, setTrip] = React.useState<ITripResponse>();
  const [client, setClient] = React.useState<boolean>(false);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [requests, setRequests] = React.useState<IDriverRequest[]>([]);
  const [notfound, setNotFound] = React.useState<boolean>(false);
  const getBookReq = useDriverStore((state) => state.getDriverBookReqs);

  const searchparams = useSearchParams();
  const id = searchparams.get("id") || "";
  const getTripById = useTripsStore((state) => state.getTripById);
  const getClientTripHistoryById = useClientTripStore(
    (state) => state.getClientTripHistoryById
  );
  const getDriverTripHistoryById = useDriverStore(
    (state) => state.getDriverTripHistoryById
  );
  React.useEffect(() => {
    if (trip?.is_driver) {
      getBookReq(id).then((requests) => setRequests(requests));
      if (requests.length === 0) {
        setNotFound(true);
      }
    }
  }, [getBookReq, id, requests.length, trip?.is_driver]);

  const handleShowReq = (id: string, tripId: string) => {
    setUserId(id);
    setTripId(tripId);
    console.log(tripId);
    setIsOpenShow(true);
  };

  React.useEffect(() => {
    getTripById(id).then((trip) => setTrip(trip));
    if (trip?.status === "completed" || "cancelled") {
      getDriverTripHistoryById(id).then((trip) => setTrip(trip));
    }

    setLoading(false);
  }, [getTripById, getClientTripHistoryById, client, trip?.status, id]);
  React.useEffect(() => {
    if (trip) {
      console.log("is_driver ", trip?.is_driver);

      if (trip.is_driver === true) {
        setClient(false);
      } else if (trip.is_driver === false) {
        setClient(true);
      }
    }
  }, [trip, id, trip?.status]);

  let button;
  if (trip?.status === "active") {
    button = (
      <Button
        title="Поездка активные"
        icon={<Icon type="thunder" color="#fff" className="w-5 h-5" />}
        className="bg-green-500 rounded-3xl  min-w-[120px] !px-0 max-w-[220px]  !py-0 mt-4"
      />
    );
  } else if (trip?.status === "completed") {
    button = (
      <Button
        title="Поездка виполнение"
        className="border !border-green-400 !text-green-400 min-w-[160px] max-w-[220px] h-[35px] mt-4"
      />
    );
  } else if (trip?.status === "cancelled") {
    button = (
      <Button
        title="Поездка отменена"
        className="border !border-red-600 !text-red-600 min-w-[160px] max-w-[220px] h-[35px] mt-4"
      />
    );
  }
  return (
    <div className="w-full flex relative flex-col ">
      {loading ? (
        <BaseSkeleton className="w-full min-h-screen" />
      ) : (
        <>
          {isOpenShow ? (
            <DriverBookRequest
              setIsOpen={setIsOpenShow}
              id={userId}
              tripId={tripId}
            />
          ) : (
            <>
              <div className="w-full flex items-center justify-between">
                <h1 className="text-[20px] lg:text-[32px] font-semibold">
                  Информация о поездке
                </h1>
                <Button
                  className="w-9 h-9"
                  icon={<Icon type="menu" className="w-8 h-8" color="#000" />}
                  onClick={() => setIsOpenMenu((current) => !current)}
                />
              </div>
              {button}
              <div className="flex w-full gap-2 items-center mt-5 relative">
                <Icon type="desk-way" />
                <div className="flex flex-col w-full  relative">
                  <div className="flex w-full items-center ">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[18px]  font-semibold">
                        {trip?.from_city.name}
                      </h3>
                      <p className="text-[--gray-150] text-[12px]">
                        {`(${trip?.from_city.region.name})`}
                      </p>
                    </div>
                  </div>
                  <div className="flex w-full items-center ">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[18px]  font-semibold">
                        {trip?.to_city.name}
                      </h3>
                      <p className="text-[--gray-150] text-[12px]">
                        {`(${trip?.to_city.region.name})`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center w-full border-b border-t mt-3 py-3 justify-between">
                <div className="flex flex-col w-[30%] items-center border-r ">
                  <p className="text-[18px] lg:text-[22px] font-semibold">
                    {trip?.start_time}
                  </p>
                  <span className="text-[--gray-150]">{trip?.date}</span>
                </div>
                <div className="flex flex-col w-[30%] items-center border-r ">
                  <p className="text-[18px] lg:text-[22px] font-semibold">
                    {trip?.max_passengers}
                  </p>
                  <span className="text-[--gray-150]">мест всего</span>
                </div>
                <div className="flex flex-col w-[30%] items-center ">
                  <p className="text-[18px] lg:text-[22px] font-semibold">
                    {trip?.price}
                  </p>
                  <span className="text-[--gray-150]">за место</span>
                </div>
              </div>
              <div className="flex w-full flex-col gap-3 mt-5 border-b pb-3">
                {trip?.is_driver && (
                  <>
                    <h3 className="text-[18px] lg:text-[22px] font-semibold mb-1">
                      Запросы
                    </h3>
                    {requests.map((req) => {
                      return (
                        <div
                          key={req.id}
                          className="flex cursor-pointer items-center gap-3 w-full justify-between"
                          onClick={() => handleShowReq(req.user.id, req.id)}
                        >
                          <div className="flex items-center gap-3">
                            <Image
                              src={req.user.avatar || "/user-avatar.svg"}
                              alt="user"
                              width={80}
                              height={80}
                              className="w-[60px] h-[60px] rounded-full"
                            />
                            <div className="flex flex-col gap-2">
                              <h4>{req.user.first_name}</h4>
                              <p className="text-[--gray-150]">
                                13 august 14:29
                              </p>
                            </div>
                          </div>
                          <Button
                            icon={
                              <Icon
                                type="arrow-right"
                                className="w-12 h-12"
                                color="#161616"
                              />
                            }
                            className="w-9 h-9"
                          />
                        </div>
                      );
                    })}
                  </>
                )}
                {/* <p className="text-[--gray-150] text-[18px]">
              Нет запросов на поездку
            </p> */}
              </div>
              <div className="flex w-full flex-col gap-3 mt-5 border-b pb-3">
                <h3 className="text-[18px] lg:text-[22px] font-semibold">
                  Пассажиры
                </h3>
                <p className="text-[--gray-150]  lg:text-[18px]">
                  Нет пассажиров
                </p>
              </div>
              <div className="flex w-full flex-col gap-3 mt-5 ">
                <h3 className="text-[18px] lg:text-[22px] font-semibold">
                  Водитель
                </h3>
                <Link
                  href={`/show-driver/driver?id=${trip?.driver.id}`}
                  className="flex items-center w-full justify-between cursor-pointer"
                >
                  <div className="flex gap-5 items-center">
                    <Image
                      src={trip?.driver.avatar || "/user-avatar.svg"}
                      alt="user"
                      className="w-[40px] lg:w-[60px] h-[40px] lg:h-[60px] rounded-full"
                      width={80}
                      height={80}
                    />
                    <h3 className="text-[18px] font-semibold">Yunus</h3>
                  </div>
                  <Icon
                    type="arrow-right"
                    color="#000"
                    className="w-9 lg:w-12 h-9 lg:h-12"
                  />
                </Link>
                <div className="flex items-center w-full mt-3 justify-between cursor-pointer">
                  <div className="flex gap-5 items-center">
                    <Icon
                      type="car"
                      className="w-6 h-6 ml-1 lg:w-8 lg:h-8 "
                      color="#000"
                    />

                    <h3 className="text-[18px] font-semibold">
                      {/* {trip?.car.brand} , {trip?.car.model} */}
                    </h3>
                  </div>
                </div>
                {client && (
                  <Button
                    title="Add"
                    className="bg-[--orange-50] !rounded-xl w-full mt-3"
                    onClick={() => setIsOpenModal((current) => !current)}
                  />
                )}
              </div>
              {isOpenModal && (
                <SendReqModal id={id} setIsOpen={setIsOpenModal} />
              )}
              {isOpenMenu && (
                <div className="w-[150px]  border z-10 bg-white flex flex-col rounded-xl shadow-lg absolute top-[50px] right-0">
                  {client && (
                    <>
                      <Button
                        title="Cancel trip"
                        className="w-full  !text-red-500 !self-start "
                        onClick={() => {
                          setIsOpenCancel((current) => !current),
                            setIsOpenMenu(false);
                        }}
                      />
                      <Link
                        href={`/comment/send/driver?id=${trip?.driver.id}&tripId=${trip?.id}`}
                      >
                        <Button
                          title="Send comment"
                          className="w-full !text-black"
                        />
                      </Link>
                    </>
                  )}
                </div>
              )}
              {isOpenCancel && (
                <CancelTrip
                  setIsopen={setIsOpenCancel}
                  id={id}
                  avatar={trip?.driver.avatar}
                  user={trip?.driver.first_name}
                  from_city={trip?.from_city.name}
                  to_city={trip?.to_city.name}
                  date={trip?.date}
                />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};
