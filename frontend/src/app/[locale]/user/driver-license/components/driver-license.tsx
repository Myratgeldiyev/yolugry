'use client';
import { IUserProfile } from '@/services/user/interfaces';
import useUserStore from '@/shared/store/user/userStore';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import { AddPhotos } from './add-photos';
import { Approve } from './approve';
import { UploadPhotos } from './upload-photos';
import { UploadSelfie } from './upload-selfie';

type Step = 'warning' | 'upload' | 'selfie';

/**
 * Driver license verification. The server status decides what is shown:
 * the upload steps (none, or retrying after a rejection) or the result.
 */
export const DriverLicense = () => {
  const t = useTranslations('IndexPage');
  const getUser = useUserStore((state) => state.getUser);
  const [user, setUser] = useState<IUserProfile | null>(null);
  const [step, setStep] = useState<Step>('warning');
  const [retrying, setRetrying] = useState(false);
  const [back, setBack] = useState<File | null>(null);
  const [front, setFront] = useState<File | null>(null);

  const load = React.useCallback(
    () => getUser().then((u) => setUser(u)),
    [getUser],
  );
  React.useEffect(() => {
    load();
  }, [load]);

  const status = user?.driver_license_status ?? 'none';
  const uploading = status === 'none' || retrying;

  const setValue = (next: string) => {
    if (next === 'approve') {
      // Uploaded: show the pending state from the server.
      setRetrying(false);
      setStep('warning');
      load();
    } else {
      setStep(next as Step);
    }
  };

  const renderContent = () => {
    if (!user) return <BaseSkeleton className="w-full h-[300px]! mt-6" />;
    if (!uploading) {
      return (
        <Approve
          status={status}
          reason={user.driver_license_reject_reason}
          onRetry={() => {
            setRetrying(true);
            setStep('upload');
          }}
        />
      );
    }
    if (step === 'upload') {
      return (
        <UploadPhotos
          setValue={setValue}
          setFirst={setFront}
          setBack={setBack}
        />
      );
    }
    if (step === 'selfie') {
      return (
        <UploadSelfie
          setValue={setValue}
          setSelfie={() => {}}
          front={front}
          back={back}
        />
      );
    }
    return <AddPhotos setValue={setValue} />;
  };

  return (
    <div className="w-full bg-white rounded-3xl shadow-lg px-3 lg:px-7 py-8">
      <h1 className="text-[22px] font-semibold">{t('VerifyDriverLicense')}</h1>
      {renderContent()}
    </div>
  );
};
