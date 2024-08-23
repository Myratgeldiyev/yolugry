"use client";
import Link from "next/link";
import { Icon } from "../icon";
import React from "react";
import { Ilogo } from "@/services/settings/interfaces";
import { getLogo } from "@/services/settings/api";
import Image from "next/image";
import useSettingsStore from "@/shared/store/settings/settingsStore";

export const Logo = () => {
  const [logo, setLogo] = React.useState<Ilogo>();

  const getlogo = useSettingsStore((state) => state.getLogo);
  const [theme, setTheme] = React.useState<string>("light");

  React.useEffect(() => {
    getLogo(theme).then((logo) => setLogo(logo));
  }, [getLogo, theme]);

  return (
    <Link className="text-white text-[26px] font-semibold" href="/">
      <Image
        src={logo?.logo || ""}
        alt="logo"
        width={100}
        height={100}
        className="w-[200px]"
      />
    </Link>
  );
};
