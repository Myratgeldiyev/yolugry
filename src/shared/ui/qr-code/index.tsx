'use client';
import Image from 'next/image';
import QRCode from 'qrcode';
import React from 'react';
import { BaseSkeleton } from '../loading-skeleton';
import { SITE_URL } from '@/shared/config/env';

export const QRCodes = () => {
  const [src, setSrc] = React.useState<string>('');
  const [isLoading, setIsloading] = React.useState<boolean>(true);

  React.useEffect(() => {
    const link = SITE_URL;
    if (link) {
      QRCode.toDataURL(link)
        .then((res) => {
          console.log('Generated QR Code for link:', link), setSrc(res);
          setIsloading(false);
        })
        .catch((err) => console.error('Error generating QR Code:', err));
    } else {
      console.error('No link provided');
    }
  }, []);
  return (
    <>
      {isLoading ? (
        <BaseSkeleton className="w-[150px] xl:w-[200px] h-[200px]" />
      ) : (
        <Image
          src={src}
          alt="QR code"
          className="w-[150px] h-[200px] object-cover"
          width={100}
          height={100}
        />
      )}
    </>
  );
};
