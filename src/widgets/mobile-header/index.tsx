"use client";
import { Container } from "@/shared/ui/container";
import Link from "next/link";

import { Icon } from "@/app/components/icon";
import { Logo } from "@/app/components/logo";
import React, { ReactNode } from "react";
import { MobItems } from "../header/mob-nav";
import { usePathname } from "next/navigation";

export const MobLayout = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = React.useState<boolean>(true);

  return (
    <>
      {isOpen && (
        <div className="w-full  fixed min-h-screen lg:min-h-auto  justify-between   flex  flex-col items-center">
          <div className="w-full h-full flex flex-col">{children}</div>

          <MobItems setIsOpen={setIsOpen} isOpen={isOpen} />
        </div>
      )}
    </>
  );
};
