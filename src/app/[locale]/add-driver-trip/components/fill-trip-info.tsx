"use client";
import { Button } from "@/app/[locale]/components/button";
import { Icon } from "@/app/[locale]/components/icon";
import { FromCity } from "./from-city";
import React from "react";
import { ToCity } from "./to-city";
import { DateTime } from "./date-time";
import { StartTime } from "./start-time";
import { SeatsTrips } from "./seats-trip-";
import { UserCar } from "./user-car";
import { Price } from "./price";
import useTripsStore from "@/shared/store/trips/tripsStore";
import useDriverStore from "@/shared/store/driver-trip/driverTripsStore";
import { start } from "repl";
import { useRouter } from "next/navigation";
import { BaseSkeleton } from "@/shared/ui/loading-skeleton";
import { getAccessToken } from "@/shared/lib/cookies/token";
import Link from "next/link";
import { useTranslations } from "next-intl";

export const FillTripInfo = () => {
  const t = useTranslations("IndexPage");
  const [disabled, setDisabled] = React.useState<boolean>(true);
  const [layout, setLayout] = React.useState<boolean>(true);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [instantBooking, setInstantBooking] = React.useState<boolean>(false);
  const [fromCity, setFromCity] = React.useState<string>("");
  const [toCity, setToCity] = React.useState<string>("");
  const [date, setDate] = React.useState<string>("");
  const [startTime, setStartTime] = React.useState<string>("");
  const [seats, setSeats] = React.useState<string>("");
  const [price, setPrice] = React.useState<string>("");
  const [carId, setCarId] = React.useState<string>("");
  const [isCarAvailable, setIscarAvailble] = React.useState<boolean>(false);
  const [isRegistered, setIsRegistered] = React.useState<boolean>(false);
  const accessToken = getAccessToken();
  const router = useRouter();

  React.useEffect(() => {
    if (accessToken) {
      setIsRegistered(true);
    }
  }, [accessToken]);

  const createTrip = useDriverStore((state) => state.createTrip);

  const handleTripCreation = async () => {
    try {
      setLoading(true);
      const data = new FormData();
      data.append("from_city_id", fromCity);
      data.append("to_city_id", toCity);
      data.append("date", date.split("T")[0]);
      data.append("start_time", startTime);
      data.append("end_time", startTime);
      data.append("price", price);
      data.append("car_id", carId);
      data.append("instant_booking", instantBooking ? "true" : "false");
      data.append("max_passengers", seats);

      const response = await createTrip(data);
      setLoading(false);
      router.replace(`/`);
      sessionStorage.setItem("trip_id", response.id.toString());
    } catch (error) {
      console.log(error);
    }
  };
  const handleBack = () => {
    router.back();
  };
  React.useEffect(() => {
    setLayout(false);
  }, [layout]);
  React.useEffect(() => {
    if (fromCity && toCity && date && startTime && price && carId && seats) {
      setDisabled(false);
    } else {
      setDisabled(true);
    }
  }, [fromCity, toCity, date, startTime, price, carId, instantBooking, seats]);
  return (
    <div className="w-full overflow-y-scroll h-[calc(100vh-10vh)] lg:h-full flex flex-col">
      {layout ? (
        <BaseSkeleton className="w-full h-full" />
      ) : (
        <>
          {isRegistered ? (
            <>
              <Button
                onClick={handleBack}
                className="!self-start w-10 !px-0 !ml-0"
                icon={
                  <Icon
                    type="narrow-right"
                    color="#000"
                    className="rotate-180 w-8 h-8 "
                  />
                }
              />
              <h1 className="text-[36px] font-semibold">{t("CreateTrip")}</h1>
              <h2 className="text-[26px] font-semibold mt-7 ">
                {t("TripInformation")}
              </h2>
              <div className="flex flex-col gap-3 mt-4">
                <FromCity setValue={setFromCity} />
                <ToCity setValue={setToCity} />
                <DateTime setValue={setDate} />
                <StartTime setValue={setStartTime} />
                <SeatsTrips setValue={setSeats} />

                <UserCar setValue={setCarId} />

                <Price setValue={setPrice} />
                <div className=" flex items-center w-full">
                  {instantBooking ? (
                    <Button
                      icon={
                        <Icon
                          type="check-fill"
                          color="#f6a643"
                          className="w-6 h-6"
                        />
                      }
                      onClick={() => setInstantBooking(false)}
                    />
                  ) : (
                    <Button
                      icon={
                        <Icon
                          type="square"
                          color="#f6a643"
                          className="w-6 h-6"
                        />
                      }
                      onClick={() => setInstantBooking(true)}
                    />
                  )}
                  <div className="">
                    <p className=" text-[16px] font-medium">
                      {t("EnableInstantBooking")}
                    </p>
                    <p className="text-[#525866] text-[12px]">
                      Accepting booking without the passenger sending you a
                      request
                    </p>
                  </div>
                </div>
                <Button
                  onClick={handleTripCreation}
                  disabled={disabled}
                  isLoading={loading}
                  title={t("CreateTrip")}
                  className="disabled:!bg-[#ECECEC] disabled:!opacity-50 !bg-[--orange-50] !rounded-xl mt-3 disabled:!text-[#737373]"
                />
              </div>
            </>
          ) : (
            <div className="w-full h-full flex flex-col gap-3 text-center items-center justify-center">
              <h1 className="text-[20px] w-[85%] font-semibold">
                {t("LoginRequiredToAddTrip")}
              </h1>
              <Link href="/register" className="w-full">
                <Button
                  title="Login"
                  className="!bg-[--black-100] h-[55px] text-[22px] font-semibold  w-full"
                />
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
};
