import { useTranslations } from 'next-intl';
import { ICancelReasons } from '@/services/subscriptions/interfaces';
import useClientTripStore from '@/shared/store/client-trip/ clientStore';
import useSubStore from '@/shared/store/subscriptions/useSubStore';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import Image from 'next/image';
import React from 'react';
import { Button } from '../button';
import { Icon } from '../icon';

interface P {
  setIsopen: (val: boolean) => void;
  isOpen: boolean;
  id: string;
  user?: string;
  avatar?: string;
  from_city?: string;
  to_city?: string;
  date?: string;
}

export const CancelTrip = ({
  setIsopen,
  isOpen,
  id,
  user,
  avatar,
  from_city,
  to_city,
  date,
}: P) => {
  const ui = useTranslations('UI');
  const [val, setVal] = React.useState<string>('');
  const [openModal, setOpenModal] = React.useState<boolean>(false);
  const [active, setActive] = React.useState<boolean>(false);
  const [selectedReasonId, setSelectedReasonId] = React.useState<string>('');
  const cancelTrip = useClientTripStore((state) => state.cancelTrip);
  const [reasons, setReasons] = React.useState<ICancelReasons[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const cancelReasons = useSubStore((state) => state.getCancelReasons);

  const handleChange = (e: string) => {
    if (e.length <= 0) {
      setActive(false);
    } else if (e.length >= 0) {
      setActive(true);
    }
  };

  const handleSelect = (title: string, id: string) => {
    setVal(title);
    setSelectedReasonId(id);
    setActive(true);
  };

  const handleSend = () => {
    const data = new FormData();
    data.append('reason_id', selectedReasonId);
    data.append('cancel_text', val);
    data.append('trip_id', id);
    cancelTrip(id, data);
    setIsopen(false);
  };

  React.useEffect(() => {
    cancelReasons().then((reasons) => {
      setReasons(reasons);
      setLoading(false);
    });
  }, [cancelReasons]);

  return (
    <div className="absolute  w-full flex flex-col h-full justify-between z-10 bg-white gap-3">
      <div className="w-full modal flex-col flex gap-3">
        <div className="flex w-full items-center justify-between border-b pb-3">
          {loading ? (
            <div className="flex items-center gap-3 w-full">
              <BaseSkeleton className="w-7 !h-8" />
              <BaseSkeleton className="w-[100px] !h-8" />
            </div>
          ) : (
            <div className="flex items-center gap-3 w-full">
              <Button
                className="!self-start w-7 h-8"
                icon={
                  <Icon
                    type="narrow-right"
                    color="#000"
                    className="rotate-180 w-6 h-8"
                  />
                }
                onClick={() => setIsopen(false)}
              />
              <p className="text-[22px] font-semibold">{ui('cancelTrip')}</p>
            </div>
          )}
        </div>
        <div className="flex items-center border-b pb-3 gap-3 w-full">
          <p className="text-[22px] w-[22%] font-semibold">To:</p>
          <Image
            src={avatar || '/user-avatar.svg'}
            alt="user"
            width={80}
            height={80}
            className="w-[35px] h-[35px] rounded-full"
          />
          <h3 className="text-[20px] font-semibold">{user}</h3>
        </div>
        <div className="flex items-center border-b pb-3 gap-3 w-full">
          <p className="text-[22px] w-[30%] font-semibold">{ui('trip')}:</p>
          <div className="flex flex-col w-full mt-3 pb-3 w-full">
            <p className="text-[18px] font-semibold">
              {from_city} - {to_city}
            </p>
            <span className="text-[--gray-150]">{date}</span>
          </div>
        </div>

        <div className="flex flex-col w-full gap-3">
          <h3 className="text-[18px] font-semibold">{ui('selectReason')}</h3>
          {reasons.map((reason) => {
            const isSelected = reason.id === selectedReasonId;
            return (
              <div
                onClick={() => handleSelect(reason.description, reason.id)}
                className="flex items-center cursor-pointer w-full gap-3"
                key={reason.id}
              >
                <Icon
                  type={isSelected ? 'circle-fill' : 'circle'}
                  color={isSelected ? '#f6a643' : '#666666'}
                  className="w-4 h-4"
                />
                <p className="text-[16px]">{reason.description}</p>
              </div>
            );
          })}
        </div>
      </div>
      <Button
        title={ui('send')}
        className="w-full h-[55px] bg-[--black-100] !rounded-lg"
        onClick={handleSend}
      />
    </div>
  );
};
