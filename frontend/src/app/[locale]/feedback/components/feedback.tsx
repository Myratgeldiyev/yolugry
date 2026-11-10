'use client';
import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import { createFeedback } from '@/services/comments/api';
import { useTranslations } from 'next-intl';
import React from 'react';

export const Feedback = () => {
  const [disabled, setDisabled] = React.useState<boolean>(true);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [phone, setPhone] = React.useState<string>('');
  const [text, setText] = React.useState<string>('');
  const [error, setError] = React.useState<string>('');
  const t = useTranslations('IndexPage');
  const ui = useTranslations('UI');

  const handleCreate = async (e: React.FormEvent) => {
    setError('');
    const formData = new FormData();
    formData.append('phone', `+993${phone}`);
    formData.append('text', text);

    try {
      await createFeedback(formData);
      setPhone('');
      setText('');
      setError('');
    } catch (error: any) {
      if (error.status === 400) {
        setError('Uncorrect phone number');
      } else if (error.status === 401) {
        console.error('Unauthorized:', error.message);
      } else if (error.status === 500) {
        console.error('Server Error:', error.message);
      } else {
        console.error('Error:', error.message);
      }
    }
  };

  React.useEffect(() => {
    if (text.length > 0 && phone.length > 0) {
      setDisabled(false);
    } else {
      setDisabled(true);
    }
  }, [phone.length, text.length]);

  const phoneInputClass = `w-full py-3 px-2 outline-none ${
    error ? 'border-red-500' : ''
  }`;

  return (
    <div className="flex flex-col w-full bg-transparent gap-3">
      <h1 className="text-[20px] font-semibold">{t('Feedback')}</h1>
      <div className="flex flex-col gap-1 w-full">
        <label htmlFor="phone" className="font-semibold text-[16px]">
          {t('PhoneNumber')} <span className="text-red-500">*</span>
        </label>
        <div
          className={`flex w-full items-center border rounded-lg px-3 py-1 ${
            error ? 'border-red-500' : ''
          }`}
        >
          <Icon type="phone" color="#e3e3e3" className="w-6 h-6" />
          <span>+993</span>
          <input
            type="tel"
            aria-label={ui('phone')}
            className={phoneInputClass}
            onChange={(e) => setPhone(e.target.value)}
            value={phone}
            maxLength={8}
            minLength={8}
          />
        </div>

        <p className="text-red-500 ">{error ? error : ''}</p>
        <label htmlFor="feedback" className="font-semibold text-[16px]">
          {t('Feedback')}
          <span className="text-red-500">*</span>
        </label>
        <div className="flex w-full items-center border rounded-lg px-3 py-1">
          <Icon type="phone" color="#e3e3e3" className="w-6 h-6" />
          <textarea
            onChange={(e) => setText(e.target.value)}
            value={text}
            maxLength={200}
            className="w-full min-h-[120px] max-h-[120px] p-1 outline-none rounded-lg "
            placeholder="Submit your feedback"
          />
        </div>
        <Button
          disabled={disabled}
          isLoading={loading}
          title={t('Send')}
          className="w-full mt-3 bg-[--black-100] !text-white !rounded-lg h-[55px]"
          onClick={handleCreate}
        />
      </div>
    </div>
  );
};
