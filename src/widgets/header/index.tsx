"use client";
import { Container } from "@/shared/ui/container";
import Link from "next/link";
import { NavItems } from "./nav-items";
import { MobItems } from "./mob-nav";
import { Icon } from "@/app/[locale]/components/icon";
import { Logo } from "@/app/[locale]/components/logo";
import React from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";

export const Header = () => {
  const t = useTranslations("IndexPage");
  const [hide, setHide] = React.useState<boolean>(false);
  const pathname = usePathname();
  React.useEffect(() => {
    if (pathname.includes("/register")) {
      setHide(true);
    } else setHide(false);
  }, [pathname, setHide]);
  return [
    !hide && (
      <div className="w-full z-20 bg-[#f7f7f7] fixed hidden border-t lg:border-none md:top-0 md:bg-[--orange-50] h-[70px] md:h-[80px] py-2 lg:flex md:!flex-row flex-col items-center">
        <Container>
          <div className="hidden md:flex items-center w-full">
            <Logo theme="light" />
            <NavItems />
          </div>
        </Container>
      </div>
    ),
  ];
};
