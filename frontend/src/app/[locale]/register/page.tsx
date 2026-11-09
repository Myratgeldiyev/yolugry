'use client';
import { Button } from '@/app/[locale]/components/button';
import {
  getAccessToken,
  setAccessToken,
  setRefreshToken,
} from '@/shared/lib/cookies/token';
import useAuthStore from '@/shared/store/auth/authStore';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React, { useRef } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Icon } from '../components/icon';
import { Loading } from '../components/loading';
import { FillInformation } from './components/filInformation';

interface FormProps {
  phone: string;
}

export default function RegisterPage() {
  const t = useTranslations('IndexPage');
  const accessToken = getAccessToken();
  const { register, handleSubmit, resetField } = useForm<FormProps>();
  const [isFocussable, setIsFoccusable] = React.useState<boolean>(false);
  const [uniqueId, setUniqueId] = React.useState<string | null>(null);
  const [isVerified, setIsVerified] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);
  const [openSubmit, setOpenSubmit] = React.useState<boolean>(false);
  const [phoneNo, setPhoneNo] = React.useState<string>('');
  const router = useRouter();
  const [smsNumber, setSmsNumber] = React.useState<string>('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = React.useState<boolean>(false);
  const locale = useLocale();
  const sendPhoneNumber = useAuthStore((state) => state.sendPhoneNumber);
  const checkVerification = useAuthStore((state) => state.checkVerification);
  const handleClickOutside = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest('.input')) {
      setIsFoccusable(false);
    }
  };
  const handleRefresh = () => {
    window.location.reload();
  };
  const onLogin = async (phone: string) => {
    try {
      const formattedPhone = `+993${phoneNo}`;
      const res = await sendPhoneNumber(formattedPhone);

      setUniqueId(res?.unique_id);
      startChecking(res?.unique_id);
      setSmsNumber(res?.verification_number);
      setLoading(true);
      console.log(res?.unique_id);
      resetField('phone');
    } catch (error) {
      console.error(error);

      setError('Please write correctly');
    }
  };
  const startChecking = (unique_id: string) => {
    const interval = setInterval(async () => {
      try {
        const res = await checkVerification(unique_id);
        setLoading(true);

        if (res.access) {
          clearInterval(interval);
          setAccessToken(res.access);
          setRefreshToken(res.refresh);
          setIsVerified(true);
          localStorage.setItem('accessToken', JSON.stringify(res.access));
          localStorage.setItem('refreshToken', JSON.stringify(res.refresh));
          setError(null);
          setLoading(false);

          if (res.is_new_user === false) {
            // Full reload so the header re-reads the new tokens; replaced in Sprint 1 auth rewrite.
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination
            window.location.href = '/';
          } else if (res.is_new_user === true) {
            setIsVerified(true);
          }
        }
      } catch (error) {
        console.error('Error during verification check:', error);
        if (error instanceof Error) {
          setError(error.message || 'Введите корректный номер телефона.');
        } else {
          setError('Введите корректный номер телефона.');
        }
      }
    }, 3000);
  };
  const message = 'Message';

  const handleSendSms = (number: string) => {
    const smsLink = `sms:${number}?body=${encodeURIComponent(message)}`;
    window.location.href = smsLink;
  };

  const onSubmit: SubmitHandler<FormProps> = ({ phone }) => {
    if (!error) {
      onLogin(phone);
    }
  };

  React.useEffect(() => {
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <>
      {!isVerified ? (
        <form
          className="fixed bottom-0 left-0 bg-white lg:static h-screen w-full md:min-h-[calc(100vh-10vh)] flex flex-col justify-center items-center  px-3 lg:px-0"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="flex flex-col justify-center items-center md:bg-[url('/patternssetka.png')] bg-no-repeat bg-center  w-full h-[40%]">
            <div className="flex   max-w-[400px] rounded-3xl flex-col w-full lg:w-[45%] xl:w-[27%] px-1 justify-between  lg:mt-0 min-h-[calc(100vh)] pb-3 lg:justify-center lg:bg-transparent bg-white">
              {!loading ? (
                <>
                  <div className="flex flex-col pb-5 w-full mt-[130px] items-center">
                    <Image
                      src="/yollogo.svg"
                      alt="user"
                      className="w-[260px] mb-3"
                      width={80}
                      height={80}
                    />

                    <p className=" lg:text-[16px] mt-10 lg:mt-0 flex w-full items-center justify-center text-center text-gray-600">
                      {/* {t('EnterPhoneNumber')}  */}
                      Введиите номер телефона чтобы войти или зарегистрироваться
                    </p>
                    {!loading && (
                      <div className="flex flex-col w-full mt-5">
                        <div
                          className={clsx(
                            'flex border items-center py-2  w-full mt-2 bg-[#EFEEF3] rounded-2xl transition-all duration-100 input',
                            {
                              'border-2 ': isFocussable,
                            },
                          )}
                          onClick={() => setIsFoccusable(true)}
                        >
                          <span className="text-[16px] ml-2 lg:text-[20px] border-r pr-2">
                            +993
                          </span>
                          <input
                            {...register('phone')}
                            ref={inputRef}
                            onChange={(e) => setPhoneNo(e.target.value)}
                            type="text"
                            maxLength={8}
                            placeholder="xx-xx-xx-xx"
                            className="bg-transparent active:bg-transparent text-[16px] h-[40px] lg:text-[20px] pl-1 outline-none w-full rounded-tr-2xl rounded-br-2xl"
                          />
                        </div>
                        {error ? (
                          <div className="flex items-center gap-1 text-red-500 text-[12px] mt-2">
                            <Icon
                              type="error-warning"
                              color="#EF4444"
                              className="w-4 h-4"
                            />
                            {error}
                          </div>
                        ) : (
                          ''
                        )}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex flex-col pb-2 h-full w-full min-h-[calc(100vh)]  items-center max-w-[400px] self-center lg:justify-center justify-between">
                  <div
                    className="w-full lg:hidden mt-8  justify-between flex items-center gap-1"
                    onClick={handleRefresh}
                  >
                    <Icon type="back-arrow" color="black" className="" />
                    <p className="text-[18px] font-semibold">
                      Подтвердите номер телефона
                    </p>
                    <span className="w-[18px]"></span>
                  </div>
                  <div className="flex flex-col w-full lg:min-w-[500px] lg:border lg:py-5 lg:items-center lg:bg-white lg:px-6 lg:rounded-3xl lg:shadow-md">
                    <Image
                      src="/login/messages.svg"
                      alt="sms"
                      className="flex self-center"
                      width={100}
                      height={100}
                    />
                    <h1
                      className={clsx(
                        ' text-center lg:border-b lg:pb-5 w-full mt-5 text-[16px]',
                        {
                          'text-[16px]': loading,
                        },
                      )}
                    >
                      Чтобы подтвердить номер телефона +993{phoneNo} отправьте
                      пустое смс наномер{' '}
                      <span className="lg:text-[#406CD2]">{smsNumber}</span>. И
                      подпждите пару минут
                    </h1>
                    {loading && (
                      <Loading className="hidden lg:flex !min-h-[100px]" />
                    )}
                  </div>

                  <Button
                    type="submit"
                    title={t('Send')}
                    onClick={() => handleSendSms(smsNumber)}
                    className="w-full lg:hidden text-[20px] h-[48px] !rounded-lg bg-[--black-100] border-none py-4 xlg:py-2 self-center hover:brightness-50 transition-all duration-200 ease-in-out overflow-hidden mt-10"
                  />
                </div>
              )}

              {!loading && (
                <Button
                  type="submit"
                  title={t('Send')}
                  onClick={handleSubmit(onSubmit)}
                  className="w-full text-[20px] h-[48px] !rounded-lg bg-[--black-100] border-none py-4 xlg:py-2 self-center hover:brightness-50 transition-all duration-200 ease-in-out overflow-hidden mt-10"
                />
              )}

              {isVerified && <p>{t('VerificationAllowed')}</p>}
            </div>
          </div>
        </form>
      ) : (
        <FillInformation />
      )}
    </>
  );
}
