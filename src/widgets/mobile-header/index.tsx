"use client";
import { Container } from "@/shared/ui/container";
import Link from "next/link";

import { Icon } from "@/app/components/icon";
import { Logo } from "@/app/components/logo";
import React from "react";
import { MobItems } from "../header/mob-nav";
import { usePathname } from "next/navigation";

export const MobHeader = () => {
  const [isOpen, setIsOpen] = React.useState<boolean>(true);

  return (
    <>
      {isOpen && (
        <div className="w-full bg-[#f7f7f7]  fixed bottom-0 z-20 border-t  h-[70px]  py-2 flex md:hidden flex-col items-center">
          <Container>
            <div className="md:hidden  w-full h-full text-black px-3">
              <MobItems setIsOpen={setIsOpen} isOpen={isOpen} />
            </div>
          </Container>
        </div>
      )}
    </>
  );
};
