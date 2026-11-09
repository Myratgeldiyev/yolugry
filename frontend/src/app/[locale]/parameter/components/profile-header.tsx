import { Icon } from '@/app/[locale]/components/icon';
import { IUserProfile } from '@/services/user/interfaces';
import useUserStore from '@/shared/store/user/userStore';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import { useLocale } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

export const ProfileHeader = () => {
  const [isLoading, setIsLoading] = React.useState<boolean>(true);

  const [user, setUser] = React.useState<IUserProfile>();
  const locale = useLocale();
  const getUser = useUserStore((state) => state.getUser);
  React.useEffect(() => {
    getUser().then((res) => setUser(res));
  }, [getUser]);
  React.useEffect(() => {
    if (user?.first_name) {
      setIsLoading(false);
    }
  }, [user?.first_name]);
  return (
    <>
      {isLoading ? (
        <BaseSkeleton className="w-full h-[85px] px-4 py-2" />
      ) : (
        <Link
          href={`/${locale}/user/profile`}
          className="w-full flex items-center justify-between bg-white rounded-xl px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <Image
              src={user?.avatar || '/user-avatar.svg'}
              alt="user"
              width={80}
              height={80}
              className="w-[60px] h-[60px] rounded-full"
            />
            <p className="text-[22px] font-semibold">{user?.first_name}</p>
          </div>
          <Icon type="arrow-right" className="w-8 h-8" color="#000" />
        </Link>
      )}
    </>
  );
};
