"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { Navigation, Pagination } from "swiper/modules";
import { useRef } from "react";
import type { Swiper as SwiperType } from "swiper";
import { Container } from "@/shared/ui/container";
import Image from "next/image";
import { Button } from "../button";
import { Icon } from "../icon";

const Slider = () => {
  const cards = [
    { id: 1, img: "/img1.jpg", title: "Card 1", desc: "Description 1" },
    { id: 2, img: "/img2.jpg", title: "Card 2", desc: "Description 2" },
    { id: 3, img: "/img3.jpg", title: "Card 3", desc: "Description 3" },
    { id: 4, img: "/img4.jpg", title: "Card 4", desc: "Description 4" },
    { id: 5, img: "/img4.jpg", title: "Card 5", desc: "Description 5" },
    { id: 6, img: "/img4.jpg", title: "Card 6", desc: "Description 6" },
    { id: 7, img: "/img4.jpg", title: "Card 7", desc: "Description 7" },
    { id: 8, img: "/img4.jpg", title: "Card 8", desc: "Description 8" },
    { id: 9, img: "/img4.jpg", title: "Card 9", desc: "Description 9" },
    { id: 10, img: "/img4.jpg", title: "Card 10", desc: "Description 10" },
    { id: 11, img: "/img4.jpg", title: "Card 11", desc: "Description 11" },
  ];

  const swiperRef = useRef<SwiperType | null>(null);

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

  return (
    <div className="hidden lg:flex flex-col relative top-[200px] left-0 w-full ">
      <Container>
        <div className="bg-[#f7f7f7] w-full rounded-3xl shadow-lg flex flex-col  py-6 px-8">
          <div className="flex w-full justify-between items-center">
            <h1 className="text-[28px] font-semibold">Популярные маршруты</h1>
            <div className="flex gap-x-3 items-center">
              <Button
                icon={
                  <Icon type="arrow-right" className="rotate-180 w-9 h-9" />
                }
                className="bg-white shadow-md w-11 h-11 !pr-1 !items-center !justify-center"
                onClick={handlePrev}
              />
              <Button
                icon={<Icon type="arrow-right" className="w-9 h-9" />}
                onClick={handleNext}
                className="bg-white shadow-md w-11 h-11 !pr-0 !items-center !justify-center"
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
              {cards.map((card) => (
                <SwiperSlide key={card.id} className="!w-[250px] mt-7">
                  <div className="w-full h-[350px] bg-white rounded-2xl">
                    <Image
                      src="/asss.jpg"
                      alt={card.title}
                      width={250}
                      height={200}
                      className="w-full rounded-tl-2xl rounded-tr-2xl h-[60%] object-cover"
                    />
                    <div className="flex flex-col py-2 px-3 ">
                      <h1 className="text-gray-600">{card.title}</h1>
                      <p className="font-semibold mt-2">{card.desc}</p>
                      <p className="text-[12px] text-gray-600 mt-3">
                        Medium price passsengers
                      </p>
                      <span className="font-bold mt-1">1200$</span>
                    </div>
                  </div>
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
