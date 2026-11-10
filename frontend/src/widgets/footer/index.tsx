'use client';
import { Logo } from '@/app/[locale]/components/logo';
import { IPopularRoutes } from '@/services/trips/interfaces';
import useTripsStore from '@/shared/store/trips/tripsStore';
import { Container } from '@/shared/ui/container';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import { QRCodes } from '@/shared/ui/qr-code';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import React from 'react';

export const Footer = () => {
  const locale = useLocale();
  const t = useTranslations('IndexPage');
  const [routes, setRoutes] = React.useState<IPopularRoutes[]>([]);
  const [isLoadingRoutes, setIsloadingRoutes] = React.useState<boolean>(true);

  const getRoutes = useTripsStore((state) => state.getPopularRoutes);
  const clearRoutesCache = useTripsStore((state) => state.clearRoutesCache);

  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };

  // for getting popular routes and when locale is changed cache is cleared
  React.useEffect(() => {
    setIsloadingRoutes(true);
    clearRoutesCache();
    getRoutes(locale).then((res) => {
      setRoutes(res);
      setIsloadingRoutes(false);
    });
  }, [locale, getRoutes, clearRoutesCache]);

  React.useEffect(() => {
    if (routes.length > 0) {
      setIsloadingRoutes(false);
    }
  }, [routes.length]);
  return (
    <div className="w-full  justify-center  absolute bottom-0 h-[55%] hidden lg:flex flex-col py-12 bg-white ">
      <Container>
        <div className="flex items-start justify-between w-full h-[300px]">
          <div className="flex text-black flex-col w-[30%] gap-5 h-[100px]">
            <Logo theme="dark" />
            <Link
              href={`/${locale}/about-drivers`}
              className="hover:text-[--orange-50] transition-all duration-200"
            >
              {t('ForDrivers')}
            </Link>
            <Link
              href={`/${locale}/passengers`}
              className="hover:text-[--orange-50] transition-all duration-200"
            >
              {t('ForPassengers')}
            </Link>

            <Link
              href={`/${locale}/terms-of-use`}
              className="hover:text-[--orange-50] transition-all duration-200"
            >
              {t('PrivacyPolicy')}
            </Link>
            <Link
              href={`/${locale}/feedback`}
              className="hover:text-[--orange-50] transition-all duration-200"
            >
              {t('Feedback')}
            </Link>
          </div>
          <div className="flex text-black flex-col  w-[30%] gap-5">
            <h1 className="xl:text-[18px] 2xl:text-[26px] font-semibold mb-2">
              {t('PopularRoutes')}
            </h1>
            {isLoadingRoutes ? (
              <div className="flex flex-col gap-5 w-[60%]">
                <BaseSkeleton className="w-full h-[30px]" />
                <BaseSkeleton className="w-full h-[30px]" />
                <BaseSkeleton className="w-full h-[30px]" />
                <BaseSkeleton className="w-full h-[30px]" />
              </div>
            ) : (
              <>
                {routes.map((route) => {
                  return (
                    <Link
                      href={`/${locale}/search/trips?fn=${
                        route.from_city.name
                      }&from_cityId=${route.from_city.id}&tn=${
                        route.to_city.name
                      }&to_cityId=${
                        route.to_city.id
                      }&db=${getCurrentDate()}&seats=1`}
                      key={`${route.from_city.id}-${route.to_city.id}`}
                      className="hover:text-[--orange-50] transition-all duration-200"
                    >
                      {route.from_city.name} - {route.to_city.name}
                    </Link>
                  );
                })}
              </>
            )}
          </div>
          <div className="flex items-start text-black flex-col w-[30%] gap-5">
            <h1 className="xl:text-[18px] 2xl:text-[26px] font-semibold">
              {t('DownloadApp')}
            </h1>

            <QRCodes />
          </div>
        </div>
        <div className="flex flex-col gap-3 w-full items-center justify-center mt-8 pt-6 border-t">
          <span className="text-[16px] text-gray-600">
            © {new Date().getFullYear()} Yolugry
          </span>
        </div>
      </Container>
    </div>
  );
};
