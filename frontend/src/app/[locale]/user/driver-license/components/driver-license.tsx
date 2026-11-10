'use client';
import { useCachedValue } from '@/shared/hooks/client-state';

import { useEffect, useState } from 'react';
import { AddPhotos } from './add-photos';
import { Approve } from './approve';
import { UploadPhotos } from './upload-photos';
import { UploadSelfie } from './upload-selfie';
import { useTranslations } from 'next-intl';

const CACHE_DURATION = 5 * 60 * 1000;

export const DriverLicense = () => {
  const t = useTranslations('IndexPage');

  const cachedContent = useCachedValue(
    'content',
    'contentTimestamp',
    CACHE_DURATION,
  );
  const [picked, setPicked] = useState<string | null>(null);
  const content = picked ?? (cachedContent || 'warning');
  const setContent = setPicked;
  const [back, setBack] = useState<File | null>(null);
  const [front, setFront] = useState<File | null>(null);
  const [selfie, setSelfie] = useState<File | null>(null);

  useEffect(() => {
    localStorage.setItem('content', content);
    localStorage.setItem('contentTimestamp', Date.now().toString());
  }, [content]);

  const renderContent = () => {
    if (content === 'warning') {
      return <AddPhotos setValue={setContent} />;
    } else if (content === 'upload') {
      return (
        <UploadPhotos
          setValue={setContent}
          setFirst={setFront}
          setBack={setBack}
        />
      );
    } else if (content === 'selfie') {
      return (
        <UploadSelfie
          setValue={setContent}
          setSelfie={setSelfie}
          front={front}
          back={back}
        />
      );
    } else if (content === 'approve') {
      return <Approve />;
    } else {
      return <AddPhotos setValue={setContent} />;
    }
  };

  return (
    <div className="w-full bg-white rounded-3xl shadow-lg px-3 lg:px-7 py-8">
      <h1 className="text-[22px] font-semibold">{t('VerifyDriverLicense')}</h1>
      {renderContent()}
    </div>
  );
};
