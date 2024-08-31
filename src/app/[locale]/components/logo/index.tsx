"use client";
import Link from "next/link";
import React from "react";
import Image from "next/image";
import useSWR from "swr";
import useSettingsStore from "@/shared/store/settings/settingsStore";
import { fetcher } from "@/shared/api/fetcher";
import { Ilogo } from "@/services/settings/interfaces";

export const Logo = () => {
  const [logos, setLogo] = React.useState<Ilogo>();

  const getLogo = useSettingsStore((state) => state.getLogo);
  const [theme, setTheme] = React.useState<string>("light");

  const { data: logo, error } = useSWR(
    `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/settings/logo?type=web&theme=${theme}`,
    fetcher
  );

  React.useEffect(() => {
    getLogo(theme).then((logo) => setLogo(logo));
  }, [getLogo, theme]);

  return (
    <Link className="text-white text-[26px] font-semibold !w-[200px]" href="/">
      <Image
        src={logos?.logo || "/yollogo.png"}
        alt="logo"
        width={100}
        height={100}
        className="w-full"
      />
    </Link>
  );
};
