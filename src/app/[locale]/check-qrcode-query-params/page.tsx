'use client';
import { getLinks } from '@/services/settings/api';
import { ILinks } from '@/services/settings/interfaces';
import { useDeviceType } from '@/shared/hooks/useDeviceType';
import React from 'react';

export default function CheckQrcodeQueryParamsPage() {
  const deviceType = useDeviceType();
  const [url, setUrl] = React.useState<ILinks[]>([]);

  React.useEffect(() => {
    getLinks()
      .then((res) => {
        setUrl(res);
      })
      .catch((err) => console.error('Error fetching links:', err));
  }, []);

  React.useEffect(() => {
    if (url.length > 0) {
      let link = '';

      if (deviceType === 'web') {
        link = url.find((item) => item.name === 'web')?.link || '';
        window.location.href = link;
      } else if (deviceType === 'ios') {
        link = url.find((item) => item.name === 'ios')?.link || '';
        window.location.href = link;
      } else if (deviceType === 'android') {
        link = url.find((item) => item.name === 'android')?.link || '';
        window.location.href = link;
      }
    }
  }, [url, deviceType]);
  return (
    <div className="flex absolute left-0 top-0 w-screen h-screen ">
      <p>Redirecting</p>
    </div>
  );
}
