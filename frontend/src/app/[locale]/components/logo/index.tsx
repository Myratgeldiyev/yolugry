'use client';
import { API_V1 } from '@/shared/config/env';
import { Ilogo } from '@/services/settings/interfaces';
import fetchRequest from '@/shared/api/fetchRequest';
import { useLocale } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import useSWR from 'swr';

interface P {
  /** "light" = mono mark for the orange header, "dark" = colour mark for white backgrounds. */
  theme: 'light' | 'dark' | string;
}

// Shipped in /public, shown immediately and whenever the API has no custom logo.
const DEFAULT_LOGOS: Record<string, string> = {
  light: '/yollogo-mono.svg',
  dark: '/yollogo.svg',
};

export const Logo = ({ theme }: P) => {
  const locale = useLocale();
  // Public endpoint: must not require a login (the shared `fetcher` does).
  const { data } = useSWR(
    `${API_V1}/settings/logo?type=web&theme=${theme}`,
    (url: string) => fetchRequest<Ilogo>(url),
    { revalidateOnFocus: false },
  );
  const src = data?.logo || DEFAULT_LOGOS[theme] || DEFAULT_LOGOS.dark;

  return (
    <Link
      className="!w-[200px] max-h-[40px] block"
      href={`/${locale}`}
      aria-label="Yolugry"
    >
      <Image
        src={src}
        alt="Yolugry"
        width={200}
        height={40}
        className="w-full h-[40px] object-contain object-left"
        priority
      />
    </Link>
  );
};
