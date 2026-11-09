'use client';

import { Icon } from '@/app/[locale]/components/icon';
import { IReceivedComments } from '@/services/comments/interfaces';
import useCommentStore from '@/shared/store/comments/commentStore';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import useSWR from 'swr';

interface P {
  setOpen: (val: boolean) => void;
}

export const Comments = ({ setOpen }: P) => {
  const getComments = useCommentStore((state) => state.getReceivedComments);
  const fetcher = (page: string, limit: string) => getComments(page, limit);
  const { data: comments, error } = useSWR<IReceivedComments>(
    ['1', '10'],
    ([page, limit]) => fetcher(page, '10'),
  );

  React.useEffect(() => {
    if (comments?.results.length === 0) {
      setOpen(true);
    }
  }, [comments, setOpen]);

  return (
    <div className="w-full flex flex-col mt-5 gap-6">
      {comments?.results.map((comment) => (
        <div
          key={comment.id}
          className="w-full flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <Link href={`/show-driver/driver?id=${comment.from_user.id}`}>
              <Image
                src={comment.from_user.avatar || '/user-avatar.svg'}
                className="w-[70px] h-[70px] rounded-full"
                alt="user"
                width={120}
                height={120}
              />
            </Link>
            <div className="flex flex-col gap-1">
              <h3 className="text-[18px] font-semibold">
                {comment.from_user.first_name}
              </h3>
              <p className="text-[--gray-150]">{comment.text}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <span>5/{comment.rating}</span>
            <Icon type="star-fill" color="#FFBF3C" className="w-5 h-5" />
          </div>
        </div>
      ))}
    </div>
  );
};
