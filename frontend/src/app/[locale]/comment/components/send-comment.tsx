'use client';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import { ITripResponse } from '@/services/trips/interfaces';
import useCommentStore from '@/shared/store/comments/commentStore';
import useTripsStore from '@/shared/store/trips/tripsStore';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import React from 'react';
import toast from 'react-hot-toast';

export const SendComment = () => {
  const ui = useTranslations('UI');
  const locale = useLocale();
  const [trip, setTrip] = React.useState<ITripResponse>();
  const [comment, setComment] = React.useState<string>('');
  const [rating, setRating] = React.useState<number>(0);
  const searchParams = useSearchParams();
  const router = useRouter();
  const getTripById = useTripsStore((state) => state.getTripById);
  const createComment = useCommentStore((state) => state.createComment);
  const tripId = searchParams.get('tripId') || '';
  // Set when a driver reviews one of the passengers.
  const toUserId = searchParams.get('toUserId');
  const [sending, setSending] = React.useState(false);

  // A passenger reviews the driver (the API picks the driver from the trip);
  // a driver names the passenger.
  const handleSubmit = async () => {
    if (!rating) return;
    setSending(true);
    try {
      const data = new FormData();
      data.append('rating', rating.toString());
      data.append('text', comment);
      data.append('trip_id', tripId);
      if (toUserId) data.append('to_user_id', toUserId);
      await createComment(data);
      toast.success(ui('reviewSent'));
      router.back();
    } catch (error) {
      const message = (error as { message?: string })?.message;
      toast.error(message || ui('somethingWrong'));
    } finally {
      setSending(false);
    }
  };

  React.useEffect(() => {
    getTripById(tripId, locale).then((trip) => setTrip(trip));
  }, [getTripById, tripId, locale]);

  const target = toUserId
    ? trip?.passengers.find((p) => p.user.id.toString() === toUserId)?.user
    : trip?.driver;

  const handleRating = (value: number) => {
    setRating(value);
  };

  return (
    <div className="w-full flex flex-col h-full gap-3">
      <div className="w-full flex-col flex gap-3">
        <div className="flex w-full items-center justify-between border-b pb-3 w-full">
          <div className="flex items-center gap-3 w-full">
            <Button
              className="!self-start w-7 h-8"
              onClick={() => router.back()}
              icon={
                <Icon
                  type="narrow-right"
                  color="#000"
                  className="rotate-180 w-6 h-8"
                />
              }
            />
            <p className="text-[22px] font-semibold">{ui('leaveReview')}</p>
          </div>
        </div>
        <div className="flex items-center border-b pb-3 gap-3 w-full">
          <p className="text-[22px] w-[22%] font-semibold">{ui('reviewTo')}:</p>
          <Image
            src={target?.avatar || '/user-avatar.svg'}
            alt=""
            width={80}
            height={80}
            className="w-[35px] h-[35px] rounded-full"
          />
          <h3 className="text-[20px] font-semibold">{target?.first_name}</h3>
        </div>
        <div className="flex items-center border-b pb-3 gap-3 w-full">
          <p className="text-[22px] w-[30%] font-semibold">{ui('trip')}:</p>
          <div className="flex flex-col w-full mt-3 pb-3 w-full">
            <p className="text-[18px] font-semibold">
              {trip?.from_city.name} - {trip?.to_city.name}
            </p>
            <span className="text-[--gray-150]">{trip?.date}</span>
          </div>
        </div>

        <div className="flex flex-col w-full h-full">
          <h3 className="text-[18px] font-semibold">{ui('yourReview')}</h3>
          <div className="flex items-center mt-3 gap-2 justify-between border-t border-r border-l rounded-tl-xl rounded-tr-xl px-6 py-1">
            {[1, 2, 3, 4, 5].map((star, index) => (
              <Button
                key={star}
                aria-label={ui('stars', { n: star })}
                aria-pressed={rating === star}
                className={`!p-0 flex items-center justify-center ${
                  index !== 4 ? 'border-r' : ''
                }`}
                icon={
                  <Icon
                    className="w-6 h-6"
                    type={rating >= star ? 'star-fill' : 'star'}
                    color="#FFBF3C"
                  />
                }
                onClick={() => handleRating(star)}
              />
            ))}
          </div>
          <div className="w-full flex-grow flex px-6 py-3 border min-h-[150px] max-h-[150px] rounded-bl-xl rounded-br-xl">
            <textarea
              className="w-full h-full resize-none flex flex-col items-start justify-start outline-none"
              placeholder={ui('commentPlaceholder')}
              aria-label={ui('commentPlaceholder')}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>
        </div>
      </div>

      <Button
        title={ui('send')}
        className="bg-[--black-100] mt-3 !rounded-lg h-[55px]"
        disabled={!rating || sending}
        onClick={handleSubmit}
      />
    </div>
  );
};
