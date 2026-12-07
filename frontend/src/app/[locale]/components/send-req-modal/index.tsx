'use client';
import useClientTripStore from '@/shared/store/client-trip/ clientStore';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React from 'react';
import toast from 'react-hot-toast';
import { Button } from '../button';
import { Icon } from '../icon';

interface P {
  setIsOpen: (val: boolean) => void;
  id: string;
  /** Called after a successful booking so the page can reload the trip. */
  onBooked?: () => void;
}

export const SendReqModal = ({ setIsOpen, id, onBooked }: P) => {
  const ui = useTranslations('UI');
  const [isOpenPerson, setIsOpenPerson] = React.useState<boolean>(true);
  const [message, setMessage] = React.useState<string | undefined>(undefined);

  const [pasNum, setPasNum] = React.useState<number>(1);
  const [addColor, setAddColor] = React.useState<string>('#f6a643');
  const [minColor, setMinColor] = React.useState<string>('#6f8b90');
  const router = useRouter();
  const locale = useLocale();
  const bookTheTrip = useClientTripStore((state) => state.bookTheTrip);

  const handleAddPasNum = () => {
    if (pasNum < 8) {
      setPasNum(pasNum + 1);
      setMinColor('#f6a643');
      if (pasNum + 1 === 8) {
        setAddColor('#6f8b90');
      } else {
        setAddColor('#f6a643');
      }
    }
  };

  const handleRemovePasNum = () => {
    if (pasNum > 1) {
      setPasNum(pasNum - 1);
      if (pasNum - 1 === 1) {
        setMinColor('#6f8b90');
      } else if (pasNum < 1) {
        setMinColor('#6f8b90');
      } else {
        setMinColor('#f6a643');
        setAddColor('#f6a643');
      }
    }
  };
  const bookTrip = async () => {
    const data = new FormData();
    data.append('person_count', pasNum.toString());
    data.append('wait_hour', '24');
    try {
      const response = await bookTheTrip(id, data, locale);
      toast.success(response.message);
      onBooked?.();
    } catch (error) {
      const message = (error as { message?: string })?.message;
      toast.error(message || ui('networkError'));
    } finally {
      setIsOpen(false);
    }
  };
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ui(isOpenPerson ? 'howManyPassengers' : 'sendRequestTitle')}
        className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md"
      >
        {!isOpenPerson ? (
          <>
            <h2 className="text-2xl font-semibold mb-4 text-center">
              {ui('sendRequestTitle')}
            </h2>
            <p className="text-center">{ui('sendRequestText')}</p>
            <div className="mt-6 flex w-full justify-center gap-5 items-center">
              <Button
                title={ui('cancel')}
                className="bg-red-600! w-[30%] text-[18px] rounded-xl!"
                onClick={() => setIsOpen(false)}
              />
              <Button
                title={ui('send')}
                onClick={bookTrip}
                className="bg-(--orange-50)! text-ink! w-[30%] text-[18px] rounded-xl!"
              />
            </div>
          </>
        ) : (
          <div className="flex flex-col">
            <h2 className="text-xl text-(--black-100) font-semibold mb-4 text-center">
              {ui('howManyPassengers')}
            </h2>
            <div className=" p-4 justify-between flex items-center w-full">
              <p className="text-(--orange-50) text-[22px] font-semibold">
                {ui('passengers')}
              </p>
              <div className="flex gap-x-5 items-center">
                <button
                  type="button"
                  aria-label={ui('fewerPassengers')}
                  disabled={pasNum <= 1}
                  onClick={handleRemovePasNum}
                >
                  <Icon
                    type="min circle"
                    color={minColor}
                    className="w-10 h-10"
                  />
                </button>

                <p className="text-3xl" aria-live="polite">
                  {pasNum}
                </p>
                <button
                  type="button"
                  aria-label={ui('morePassengers')}
                  disabled={pasNum >= 8}
                  onClick={handleAddPasNum}
                >
                  <Icon
                    type="add circle"
                    color={addColor}
                    className="w-10 h-10"
                  />
                </button>
              </div>
            </div>
            <Button
              title={ui('next')}
              className="bg-(--orange-50)! text-ink! w-[50%] self-center! mt-5 text-[18px] rounded-xl!"
              onClick={() => setIsOpenPerson(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
