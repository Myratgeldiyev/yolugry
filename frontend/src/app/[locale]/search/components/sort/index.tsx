import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import { SelectCheck } from '@/app/[locale]/components/select-check';
import { SelectRadio } from '@/app/[locale]/components/select-radio';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

interface P {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  setIsFilterValue: (val: string) => void;
  setGoingTimeFrom: (val: string) => void;
  setGoingTimeTo: (val: string) => void;
}
export const Sort = ({
  setIsOpen,
  isOpen,
  setIsFilterValue,
  setGoingTimeFrom,
  setGoingTimeTo,
}: P) => {
  const t = useTranslations('Filter');
  const planlist = [
    { icon: 'time', name: t('Earliest trips'), type: 'start_time' },
    { icon: 'database', name: t('Cheapest trips'), type: 'price' },
  ];
  const checkList = [
    { number: '9', name: '12:00-18:00', valueFrom: '12:00', valueTo: '18:00' },
    { number: '3', name: t('After'), valueFrom: '18:00', valueTo: '22:00' },
  ];
  const [animate, setAnimate] = useState<string>('');
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setAnimate(isOpen ? 'slide-up' : 'slide-down');
      } else {
        setAnimate('');
      }
    };

    handleResize();

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen]);

  return (
    <>
      {isOpen && (
        <section className="absolute top-10 lg:min-h-auto lg:justify-start lg:max-h-[200px] bg-black/25 h-full lg:h-auto bg-opacity-25 justify-end inset-0 left-0 lg:z-0 lg:static w-full z-30 xl:px-0 xl:bg-transparent lg:bg-white xl:w-[30%] flex flex-col min-h-screen ">
          <div
            className={clsx(
              'flex flex-col w-full bg-white lg:h-[40%] h-[70%]  rounded-2xl transition-all duration-300',
              animate,
            )}
          >
            <div className="flex flex-col w-full bg-white px-3 py-5 rounded-2xl">
              <div className="w-full flex justify-end items-center">
                <div className="w-[55%] flex  xl:hidden  justify-between items-center">
                  <h3 className="text-[#000] font-semibold text-[22px] ">
                    {t('Filter')}
                  </h3>
                  <Button
                    icon={<Icon type="close" color="#000" />}
                    className="w-9 h-9 self-start"
                    onClick={() => setIsOpen(false)}
                  />
                </div>
              </div>
              <div className="w-full flex justify-between items-center px-3">
                <h3 className="text-black font-semibold text-[22px] ">
                  {t('Sorting')}
                </h3>
              </div>

              <SelectRadio
                plans={planlist}
                setIsFilterValue={setIsFilterValue}
              />
            </div>
            <div className="flex flex-col w-full mt-5 bg-white px-3 py-5 rounded-2xl">
              <div className="w-full flex justify-between items-center px-3">
                <h3 className="text-black font-semibold text-[22px] ">
                  {t('Going time')}
                </h3>
              </div>
              <SelectCheck
                plans={checkList}
                setGoingTimeFrom={setGoingTimeFrom}
                setGoingTimeTo={setGoingTimeTo}
              />
              <Button
                title={t('Select')}
                className="bg-[--orange-50] w-full mt-5 lg:hidden"
                onClick={() => setIsOpen(false)}
              />
            </div>
          </div>
        </section>
      )}
    </>
  );
};
