'use client';
import { SITE_URL } from '@/shared/config/env';
import Image from 'next/image';
import React from 'react';
import { BaseSkeleton } from '../loading-skeleton';

/** QR code of the site address, for the "open on your phone" block. */
export const QRCodes = () => {
  const [src, setSrc] = React.useState<string>('');

  React.useEffect(() => {
    let cancelled = false;
    // The generator is only needed here, so it stays out of the main bundle.
    import('qrcode')
      .then((QRCode) => QRCode.toDataURL(SITE_URL))
      .then((url) => !cancelled && setSrc(url))
      .catch((err) => console.error('Error generating QR Code:', err));
    return () => {
      cancelled = true;
    };
  }, []);

  return src ? (
    <Image
      src={src}
      alt="QR code"
      className="w-[150px] h-[200px] object-cover"
      width={100}
      height={100}
      unoptimized
    />
  ) : (
    <BaseSkeleton className="w-[150px] xl:w-[200px] h-[200px]" />
  );
};
