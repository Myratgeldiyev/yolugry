"use client";
import Link from "next/link";
import { Icon } from "../icon";
import React from "react";
import { Ilogo } from "@/services/settings/interfaces";
import { getLogo } from "@/services/settings/api";
import Image from "next/image";

export const Logo = () => {
  //   const [logo, setLogo] = React.useState<Ilogo>();

  //   const getlogo = getLogo;
  //   const [theme, setTheme] = React.useState<string>("light");

  //   React.useEffect(() => {
  //     const params = new FormData();
  //     params.append("type", "web");
  //     params.append("theme", theme);

  //     getlogo(params).then((logo) => setLogo(logo));
  //   }, [getlogo, theme]);

  return (
    <Link className="text-white text-[26px] font-semibold" href="/">
      {/* <Image
        src={logo?.logo || ""}
        alt="logo"
        width={100}
        height={100}
        className="w-[200px]"
      /> */}
      <Icon type="logo" />
    </Link>
  );
};
