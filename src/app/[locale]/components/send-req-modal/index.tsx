'use client';
import { getAccessToken } from '@/shared/lib/cookies/token';
import useClientTripStore from '@/shared/store/client-trip/ clientStore';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import React from 'react';
import toast from 'react-hot-toast';
import { Button } from '../button';
import { Icon } from '../icon';

interface P {
  setIsOpen: (val: boolean) => void;
  id: string;
}

export const SendReqModal = ({ setIsOpen, id }: P) => {
  const [isOpenPerson, setIsOpenPerson] = React.useState<boolean>(true);
  const [message, setMessage] = React.useState<string | undefined>(undefined);

  const [pasNum, setPasNum] = React.useState<number>(1);
  const [addColor, setAddColor] = React.useState<string>('#f6a643');
  const [minColor, setMinColor] = React.useState<string>('#6f8b90');
  const accessToken = getAccessToken();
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
    try {
      const data = new FormData();
      data.append('person_count', pasNum.toString());
      data.append('wait_hour', '1');

      if (accessToken) {
        const response = await bookTheTrip(id, data, accessToken);

        if (response.message === 'You already booked that trip') {
          router.replace(`/${locale}/user/trips`);
          toast.error('You already booked that trip');
        } else if (response.message === 'Unexpected response format.') {
          toast.error('Unexpected response format.');
        } else {
          toast.success('You successfully booked that trip');
        }

        setIsOpen(false);
      }
    } catch (error) {
      toast.error('Network or server error.');
      setIsOpen(false);
    }
  };
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        {!isOpenPerson ? (
          <>
            <h2 className="text-2xl font-semibold mb-4 text-center">
              Do you want to send request?
            </h2>
            <p className="text-center">
              Your request will be send after confirm the request
            </p>
            <div className="mt-6 flex w-full justify-center gap-5 items-center">
              <Button
                title="Cancel"
                className="!bg-red-600 w-[30%] text-[18px] !rounded-xl"
                onClick={() => setIsOpen(false)}
              />
              <Button
                title="Send"
                onClick={bookTrip}
                className="!bg-[--orange-50] w-[30%] text-[18px] !rounded-xl"
              />
            </div>
          </>
        ) : (
          <div className="flex flex-col">
            <h2 className="text-xl text-[--black-100] font-semibold mb-4 text-center">
              How many passenger do you choose?
            </h2>
            <div className=" p-4 justify-between flex items-center w-full">
              <p className="text-[--orange-50] text-[22px] font-semibold">
                Passengers
              </p>
              <div className="flex gap-x-5 items-center">
                <div onClick={handleRemovePasNum}>
                  <Icon
                    type="min circle"
                    color={minColor}
                    className="w-10 h-10 cursor-pointer"
                  />
                </div>

                <p className="text-3xl"> {pasNum} </p>
                <div onClick={handleAddPasNum}>
                  <Icon
                    type="add circle"
                    color={addColor}
                    className="w-10 h-10 cursor-pointer"
                  />
                </div>
              </div>
            </div>
            <Button
              title="Next"
              className="!bg-[--orange-50] w-[50%] !self-center mt-5 text-[18px] !rounded-xl"
              onClick={() => setIsOpenPerson(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
