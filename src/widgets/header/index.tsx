"use client";
import { Container } from "@/shared/ui/container";
import Link from "next/link";
import { NavItems } from "./nav-items";
import { MobItems } from "./mob-nav";
import { Icon } from "@/app/components/icon";
import { Logo } from "@/app/components/logo";
import React from "react";

export const Header = () => {
  const [isOpen, setIsOpen] = React.useState<boolean>(false);

  return (
    <div className="w-full z-20 bg-[#f7f7f7]  fixed bottom-0 border-t lg:border-none md:top-0 md:bg-[--orange-50] h-[70px] md:h-[80px] py-2 flex md:!flex-row flex-col items-center">
      <Container>
        <div className="hidden md:flex items-center w-full">
          <Logo />
          <NavItems />
        </div>
      </Container>
      <div className="md:hidden  w-full h-full text-black px-3">
        <MobItems setIsOpen={setIsOpen} />
      </div>
    </div>
  );
};
