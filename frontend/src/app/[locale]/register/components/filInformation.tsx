import { Button } from '@/app/[locale]/components/button';
import { getAccessToken } from '@/shared/lib/cookies/token';
import { setInformation } from '@/shared/lib/localStorage/information';
import useAuthStore from '@/shared/store/auth/authStore';
import useUserStore from '@/shared/store/user/userStore';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React, { useRef } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Icon } from '../../components/icon';

interface FormProps {
  firstName: string;
  lastName: string;
  date: string;
  avatar: FileList;
}

export const FillInformation = () => {
  const t = useTranslations('IndexPage');
  const ui = useTranslations('UI');

  const [loading, setLoading] = React.useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
  const [dateError, setDateError] = React.useState<string | null>(null);
  const { register, handleSubmit, setValue } = useForm<FormProps>();
  const router = useRouter();
  const updateUser = useUserStore((state) => state.updateUser);
  const refreshAccessToken = useAuthStore((state) => state.sendRefreshToken);
  const accessToken = getAccessToken();
  const handleChooseFile = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        setSelectedImage(reader.result as string);
      };
      setValue('avatar', files);
    }
  };
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, '');
    if (input.length > 2) input = input.replace(/^(\d{2})(\d)/, '$1/$2');
    if (input.length > 5)
      input = input.replace(/^(\d{2})\/(\d{2})(\d+)/, '$1/$2/$3');
    if (input.length > 10) input = input.slice(0, 10);
    setValue('date', input);
  };
  const convertToYYYYMMDD = (date: string): string => {
    const [day, month, year] = date.split('/');
    return `${year}-${month}-${day}`;
  };
  const onSubmit: SubmitHandler<FormProps> = async ({
    firstName,
    lastName,
    date,
    avatar,
  }) => {
    setLoading(true);
    try {
      if (accessToken) {
        const formattedDate = convertToYYYYMMDD(date);
        const formData = new FormData();
        formData.append('first_name', firstName);
        formData.append('last_name', lastName);
        formData.append('birth_date', formattedDate);
        if (avatar && avatar.length > 0) {
          formData.append('avatar', avatar[0]);
        }

        await updateUser(formData, accessToken);

        const formDataObject = {
          first_name: firstName,
          last_name: lastName,
          birth_date: date,
        };
        setInformation(JSON.stringify(formDataObject));
        router.replace('/');
      }
    } catch (error) {
      console.error(error);
      if (error instanceof Error) {
        if (error.message.includes('birth_date')) {
          setDateError(t('UserMustbeOlder'));
        } else {
          setDateError(t('UserMustbeOlder'));
        }
      } else {
        setDateError('An unknown error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen flex px-3 xl:px-0 flex-col items-center justify-center lg:pt-[100px] w-full">
      <div className="flex flex-col w-full h-full items-center justify-center ">
        <div className="flex flex-col lg:w-[35%] w-full bg-white p-4 lg:p-8 rounded-3xl">
          <h1 className="text-black border-b pb-5 text-center text-[24px] xl:text-[36px] font-semibold">
            {t('FillYourInformation')}
          </h1>
          <form
            className="flex flex-col w-full "
            onSubmit={handleSubmit(onSubmit)}
          >
            <div className="flex gap-x-5 mt-5 items-center justify-center">
              {selectedImage ? (
                <Image
                  src={selectedImage}
                  alt="Selected Image"
                  width={100}
                  height={100}
                  className="rounded-full border w-[80px] h-[80px] xl:w-[100px] xl:h-[100px]"
                />
              ) : (
                <div className="rounded-full border bg-gray-200 flex items-center justify-center w-[80px] h-[80px] xl:w-[100px] xl:h-[100px] text-center text-[10px]">
                  {t('NoImage')}
                </div>
              )}
              <input
                {...register('avatar')}
                ref={inputRef}
                type="file"
                className="hidden"
                onChange={handleFileChange}
                accept="image/*"
              />
              <Button
                title={ui('uploadPhoto')}
                className="bg-(--orange-50) text-ink! rounded-xl! border-none"
                onClick={handleChooseFile}
              />
            </div>
            <div className="flex flex-col gap-y-6 w-full mt-3 xl:mt-0">
              <div className="flex flex-col gap-y-2 w-full">
                <label className=" font-semibold" htmlFor="firstName">
                  {t('FirstName')}
                </label>
                <input
                  {...register('firstName')}
                  type="text"
                  placeholder={ui('yourName')}
                  aria-label={ui('yourName')}
                  className="w-full rounded-lg outline-hidden bg-transparent pl-2 focus:border-(--orange-50) focus:border border py-3"
                />
              </div>
              <div className="flex flex-col gap-y-2 w-full">
                <label className=" font-semibold" htmlFor="lastName">
                  {t('LastName')}
                </label>
                <input
                  placeholder={ui('yourSurname')}
                  aria-label={ui('yourSurname')}
                  {...register('lastName')}
                  type="text"
                  className="w-full rounded-lg outline-hidden bg-transparent pl-2 focus:border-(--orange-50) focus:border border py-3"
                />
              </div>
              <div className="flex flex-col gap-y-2 w-full">
                <label className="font-semibold" htmlFor="date">
                  {ui('birthDate')}
                </label>
                <input
                  {...register('date')}
                  type="text"
                  placeholder="DD/MM/YYYY"
                  aria-label={ui('birthDate')}
                  maxLength={10}
                  onChange={handleDateChange}
                  className="w-full rounded-lg outline-hidden bg-transparent pl-2 focus:border-(--orange-50) focus:border border py-3"
                />
                {dateError ? (
                  <div className="flex items-center gap-1 text-red-500 text-[12px] mt-2">
                    <Icon
                      type="error-warning"
                      color="#EF4444"
                      className="w-4 h-4"
                    />
                    {dateError}
                  </div>
                ) : (
                  ''
                )}
              </div>
              <Button
                type="submit"
                title={t('Next')}
                className="bg-(--black-100) rounded-xl! border-none w-full sm:w-[250px] sm:self-center xl:w-full"
              />
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
