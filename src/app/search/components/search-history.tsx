"use client";
import { Icon } from "@/app/components/icon";
import { ISearchHistory } from "@/services/trips/interfaces";
import { getAccessToken } from "@/shared/lib/cookies/token";
import useTripsStore from "@/shared/store/trips/tripsStore";
import { Container } from "@/shared/ui/container";
import clsx from "clsx";
import Link from "next/link";
import React from "react";

interface P {
  className?: string;
}

export const SearchHistory = ({ className }: P) => {
  const accessToken = getAccessToken();
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [history, setHistory] = React.useState<ISearchHistory[]>([]);
  const getHistory = useTripsStore((state) => state.getSearchHistory);
  React.useEffect(() => {
    if (accessToken) {
      getHistory().then((history) => setHistory(history));
    }
  }, [getHistory, accessToken]);

  return (
    <Container>
      <div className={clsx("flex  flex-col  gap-y-2", className)}>
        <h3 className="lg:text-[30px] text-[20px] font-semibold">
          Search history
        </h3>
        {history.length === 0 ? (
          <p className="text-gray-500">Not Found</p>
        ) : (
          <div className="flex flex-col gap-3 w-full max-h-[150px] overflow-y-scroll">
            {history.map((his) => {
              return (
                <Link
                  href={`/search/trips?fn=${his.from_city.name}&from_cityId=${his.from_city.id}&tn=${his.to_city.name}&to_cityId=${his.to_city.id}&db=${his.date}&seats=${his.person_count}`}
                  key={his.id}
                  className="text-[--orange-50] flex items-center gap-3 hover:text-black transition-all duration-150 ease-in-out"
                  onMouseOver={() => setActiveId(his.id)}
                  onMouseOut={() => setActiveId(null)}
                >
                  <Icon
                    type="time"
                    className="w-4 h-4"
                    color={activeId === his.id ? "#000" : "#f6a643"}
                  />
                  <p>
                    {his.from_city.name} - {his.to_city.name}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </Container>
  );
};
