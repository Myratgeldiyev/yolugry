'use client';
import { useStoredValue } from '@/shared/hooks/client-state';
import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import useUserStore from '@/shared/store/user/userStore';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React from 'react';
import { API_V1 } from '@/shared/config/env';
import useSWR from 'swr';
import { AddPhoto } from './add-photo';
import { DateTime } from './date-time';

export const EditUser = () => {
  const t = useTranslations('IndexPage');
  const getUser = useUserStore((state) => state.getUser);
  const fetcher = () => getUser();
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [btnLoading, setBtnLoading] = React.useState<boolean>(false);
  const [disabled, setDisabled] = React.useState<boolean>(true);
  const [name, setName] = React.useState<string>('');
  const [last, setLast] = React.useState<string>('');
  const [birth, setBirth] = React.useState<string>('');
  const { back } = useRouter();

  const { data: user, error, mutate } = useSWR(`${API_V1}/user`, fetcher);
  const updateUserPartially = useUserStore(
    (state) => state.updateUserPartially,
  );

  const [avatar, setAvatar] = React.useState<string | null>(null);
  const cachedAvatar = useStoredValue('userAvatar');
  // Fill the form once the profile arrives (and again if it is refetched).
  const [syncedUser, setSyncedUser] = React.useState<typeof user>(undefined);
  if (user && user !== syncedUser) {
    setSyncedUser(user);
    setName(user.first_name);
    setLast(user.last_name);
    setBirth(user.birth_date);
    if (user.avatar) setAvatar(user.avatar);
    setLoading(false);
  }
  if (!avatar && cachedAvatar) setAvatar(cachedAvatar);
  React.useEffect(() => {
    if (user?.avatar) localStorage.setItem('userAvatar', user.avatar);
  }, [user?.avatar]);

  const saveNewValue = async () => {
    const formData = new FormData();
    formData.append('first_name', name);
    formData.append('last_name', last);
    formData.append('birth_date', birth);

    setBtnLoading(true);
    setLoading(true);
    try {
      await updateUserPartially(formData);

      await mutate();
      setBtnLoading(false);
      setLoading(false);
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const handleDiscard = () => {
    setName('');
    setLast('');
    setBirth('');
  };

  return (
    <div className="w-full lg:h-full h-[100vh] fixed lg:static left-0 top-0 flex flex-col gap-y-2 bg-white lg:rounded-3xl py-5 px-3 lg:shadow-md lg:px-7">
      <button
        className="flex items-center gap-2 lg:hidden"
        onClick={() => back()}
      >
        <Icon type="back-arrow" />
        <p className="text-[18px] font-medium"> {t('EditProfile')}</p>
      </button>
      {loading ? (
        <BaseSkeleton className="w-[70%] !h-8" />
      ) : (
        <h1 className="text-[24px] hidden lg:flex text-center lg:text-start lg:text-[36px] font-semibold">
          {t('EditProfile')}
        </h1>
      )}
      <div className="flex flex-col gap-2 items-center w-full">
        {loading ? (
          <>
            <div className="relative flex flex-col justify-center mt-2 mb-5">
              <BaseSkeleton className="w-[160px] h-[160px] lg:w-[210px] lg:h-[210px] !rounded-full" />
            </div>
            <BaseSkeleton className="mt-5 !h-8 w-[300px] " />
            <span className="w-full h-1 bg-gray-100 mt-5" />
          </>
        ) : (
          <>
            <div className="relative flex flex-col justify-center mt-2 mb-5">
              <Image
                src={avatar || '/user-avatar.svg'}
                alt="user"
                width={120}
                height={120}
                className="w-[160px] h-[160px] lg:w-[210px] lg:h-[210px] rounded-full border"
              />
              <Button
                title={t('Upload')}
                className="w-[130px]  !absolute bottom-[-5px] right-4 lg:right-10 bg-white font-semibold h-[50px] text-[16px] lg:text-[16px] !text-black !rounded-3xl"
                icon={<Icon type="add-photo" className="" color="#000" />}
                onClick={() => setIsOpen(true)}
              />
            </div>
            <p className="text-[22px] font-semibold mt-5 border-b pb-5 w-full text-center">
              {user?.phone}
            </p>
          </>
        )}

        <div className="flex flex-col gap-3 w-full mt-5">
          <div className="w-full flex flex-col gap-2">
            <label className="font-medium pl-3">
              {t('Name')}
              <span className="text-[#375DFB]">*</span>
            </label>
            {loading ? (
              <BaseSkeleton className="w-full !h-[50px]" />
            ) : (
              <input
                required
                value={name}
                type="text"
                onChange={(e) => {
                  setName(e.target.value);
                  setDisabled(false);
                }}
                className="rounded-2xl outline-none bg-transparent focus:border-[--brand-100] placeholder:text-black w-full py-3 border-[#E2E4E9] px-5 text-[18px] font-semibold border"
              />
            )}
          </div>
          <div className="w-full flex flex-col gap-2">
            <label className="font-medium pl-3"> {t('LastName')}</label>
            {loading ? (
              <BaseSkeleton className="w-full !h-[50px]" />
            ) : (
              <input
                required
                value={last}
                type="text"
                onChange={(e) => {
                  setLast(e.target.value);
                  setDisabled(false);
                }}
                className="rounded-2xl outline-none bg-transparent focus:border-[--brand-100] placeholder:text-black w-full py-3 border-[#E2E4E9] px-5 text-[18px] font-semibold border"
              />
            )}
          </div>
          <div className="w-full flex flex-col gap-2">
            <label className="font-medium pl-3">
              {t('BirthDate')} <span className="text-[#375DFB]">*</span>
            </label>
            {loading ? (
              <BaseSkeleton className="w-full !h-[50px]" />
            ) : (
              <DateTime
                setDisabled={setDisabled}
                setValue={setBirth}
                age={user?.birth_date}
              />
            )}
          </div>
          <div className="flex items-center gap-3 mt-5">
            <Button
              title={t('Discard')}
              className="w-full h-[50px] !border !border-gray-400 !rounded-xl !text-[--black-100] text-[16px] font-medium"
              onClick={handleDiscard}
            />

            <Button
              disabled={disabled}
              title={t('SaveChanges')}
              className="w-full !rounded-xl h-[50px] bg-[--black-100] text-[16px]"
              onClick={saveNewValue}
              isLoading={btnLoading}
            />
          </div>
        </div>
        {isOpen && <AddPhoto setIsOpen={setIsOpen} img={user?.avatar} />}
      </div>
    </div>
  );
};
