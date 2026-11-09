import { useEffect, useState } from 'react';

export const useDeviceType = (): string => {
  const [deviceType, setDeviceType] = useState('unknown');

  useEffect(() => {
    const userAgent = navigator.userAgent || navigator.vendor;
    const platform = navigator.platform.toLowerCase();

    if (platform.includes('mac') || platform.includes('win')) {
      setDeviceType('web');
    } else if (/iPad|iPhone|iPod/.test(userAgent)) {
      setDeviceType('ios');
    } else if (/android/i.test(userAgent)) {
      setDeviceType('android');
    } else {
      setDeviceType('other');
    }
  }, []);

  return deviceType;
};
