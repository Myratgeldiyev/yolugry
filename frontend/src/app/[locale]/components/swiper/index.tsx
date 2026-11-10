'use client';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Swiper, SwiperSlide } from 'swiper/react';

import { IPopularRoutes } from '@/services/trips/interfaces';
import useTripsStore from '@/shared/store/trips/tripsStore';
import { Container } from '@/shared/ui/container';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import React, { useRef } from 'react';
import type { Swiper as SwiperType } from 'swiper';
import { Navigation, Pagination } from 'swiper/modules';
import { Button } from '../button';
import { Icon } from '../icon';

const Slider = () => {
  const ui = useTranslations('UI');
  const getCurrentDate = (): string => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };
  const [routes, setRoutes] = React.useState<IPopularRoutes[]>([]);
  const getRoutes = useTripsStore((state) => state.getPopularRoutes);
  const swiperRef = useRef<SwiperType | null>(null);
  const locale = useLocale();
  const handleNext = () => {
    if (swiperRef.current) {
      swiperRef.current.slideNext();
    }
  };

  const handlePrev = () => {
    if (swiperRef.current) {
      swiperRef.current.slidePrev();
    }
  };

  React.useEffect(() => {
    getRoutes(locale).then((routes) => setRoutes(routes));
  }, [getRoutes, locale]);
  return (
    <div className="hidden lg:flex flex-col relative top-[200px] left-0 w-full ">
      <Container>
        <div className="bg-[#f7f7f7] w-full rounded-3xl shadow-lg flex flex-col  py-6 px-8">
          <div className="flex w-full justify-between items-center">
            <h1 className="text-[28px] font-semibold">{ui('popularRoutes')}</h1>
            <div className="flex gap-x-3 items-center">
              <Button
                icon={
                  <Icon
                    type="arrow-right"
                    color="#f6a643"
                    className="rotate-180 w-9 h-9"
                  />
                }
                className="bg-white shadow-md w-11 h-11 !pr-1 !rounded-full !items-center !justify-center"
                onClick={handlePrev}
              />
              <Button
                icon={
                  <Icon
                    type="arrow-right"
                    color="#f6a643"
                    className="w-9 h-9"
                  />
                }
                onClick={handleNext}
                className="bg-white shadow-md w-11 h-11 !pr-0 !rounded-full !items-center !justify-center"
              />
            </div>
          </div>
          <div className="swiper-container lo">
            <Swiper
              modules={[Navigation, Pagination]}
              spaceBetween={30}
              className="w-auto"
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
              slidesPerView={3}
            >
              {routes.map((card) => (
                <SwiperSlide
                  key={card.trip_count}
                  className="!w-[250px] mt-7 cursor-pointer shadow-lg  rounded-2xl"
                >
                  <Link
                    href={`/search/trips?fn=${
                      card.from_city.name
                    }&from_cityId=${card.from_city.id}&tn=${
                      card.to_city.name
                    }&to_cityId=${
                      card.to_city.id
                    }&db=${getCurrentDate()}&seats=1`}
                    className="w-full h-[350px] bg-white"
                  >
                    <Image
                      src="/asss.jpg"
                      alt={card.from_city.name}
                      width={250}
                      height={200}
                      className="w-full rounded-tl-2xl rounded-tr-2xl h-[60%] object-cover"
                    />
                    <div className="flex flex-col py-2 px-3 ">
                      <h1 className="text-gray-600">{card.from_city.name}</h1>
                      <p className="font-semibold mt-2">{card.to_city.name}</p>
                      <p className="text-[12px] text-gray-600 mt-3">
                        Medium price passsengers
                      </p>
                      <span className="font-bold mt-1">1200$</span>
                    </div>
                  </Link>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default Slider;
