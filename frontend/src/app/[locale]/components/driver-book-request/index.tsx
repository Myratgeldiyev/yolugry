import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Button } from '../button';
import { Icon } from '../icon';
import useUserStore from '@/shared/store/user/userStore';
import React from 'react';
import toast from 'react-hot-toast';
import { IShowUser, IUserProfile } from '@/services/user/interfaces';
import useDriverStore from '@/shared/store/driver-trip/driverTripsStore';
import { useParams, useSearchParams } from 'next/navigation';

interface P {
  setIsOpen: (val: boolean) => void;
  /** The passenger's user id. */
  id: string;
  /** The booking request id. */
  requestId: string;
  /** Called after accept/decline so the trip page can reload. */
  onDone?: () => void;
}

export const DriverBookRequest = ({ setIsOpen, id, requestId, onDone }: P) => {
  const ui = useTranslations('UI');
  const [user, setUser] = React.useState<IShowUser>();
  const getUserProfile = useUserStore((state) => state.getUserProfile);
  const searchParams = useSearchParams();
  const params = useParams<{ id: string }>();
  // Old links used /trip/source?id=…; keep them working.
  const tripId =
    params.id && params.id !== 'source'
      ? params.id
      : searchParams.get('id') || '';
  const acceptReq = useDriverStore((state) => state.acceptTrip);
  const declineReq = useDriverStore((state) => state.declineTrip);
  const answer = async (action: typeof acceptReq) => {
    try {
      const { message } = await action(requestId, tripId);
      toast.success(message);
      onDone?.();
    } catch (error) {
      toast.error(
        (error as { message?: string })?.message || ui('somethingWrong'),
      );
    } finally {
      setIsOpen(false);
    }
  };
  const handleAccept = () => answer(acceptReq);
  const handleDecline = () => answer(declineReq);
  React.useEffect(() => {
    getUserProfile(id).then((user) => setUser(user));
  }, [getUserProfile, id]);
  return (
    <div className="flex w-full flex-col">
      <Button
        className="!self-start mb-5 !pl-0"
        icon={
          <Icon
            type="narrow-right"
            className="rotate-180 w-9 h-9"
            color="#161616s"
          />
        }
        onClick={() => setIsOpen(false)}
      />
      <div className="flex items-center gap-5 justify-between">
        <div className="flex items-center gap-5">
          <Image
            src={user?.avatar || '/user-avatar.svg'}
            alt="user"
            className="w-[100px] h-[100px] rounded-full"
            width={100}
            height={100}
          />
          <div className="flex flex-col">
            <h3 className="text-[28px] font-semibold text-[--black-150]">
              {user?.first_name}
            </h3>
            <p className="text-[18px]">
              {ui('age')} {user?.age}
            </p>
          </div>
        </div>
        <div className="flex  gap-3">
          <Button
            title={ui('reject')}
            className="border !border-[--brand-100] !text-[--brand-100] !py-0 !text-[14px] !h-7"
            onClick={handleDecline}
          />
          <Button
            title={ui('accept')}
            className="bg-[--brand-100] !py-0 !text-[14px] !h-7"
            onClick={handleAccept}
          />
        </div>
      </div>
    </div>
  );
};
