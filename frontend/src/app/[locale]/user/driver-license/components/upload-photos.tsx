import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import React, { useEffect, useRef, useState } from 'react';

interface P {
  setValue: (val: string) => void;
  setFirst: (file: File | null) => void;
  setBack: (file: File | null) => void;
}

export const UploadPhotos: React.FC<P> = ({ setValue, setFirst, setBack }) => {
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [disabled, setDisabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const t = useTranslations('IndexPage');

  const [uploadStatus, setUploadStatus] = useState({
    selfie: 'idle',
    license: 'idle',
  });
  const [progress, setProgress] = useState({
    selfie: 0,
    license: 0,
  });

  const selfieInputRef = useRef<HTMLInputElement>(null);
  const licenseInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: 'selfie' | 'license',
  ) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (type === 'selfie') {
        setSelfieFile(file);
        uploadFile(file, 'selfie');
      } else {
        setLicenseFile(file);
        uploadFile(file, 'license');
      }
    }
  };

  const handleDrop = (
    e: React.DragEvent<HTMLDivElement>,
    type: 'selfie' | 'license',
  ) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      if (type === 'selfie') {
        setSelfieFile(file);
        uploadFile(file, 'selfie');
      } else {
        setLicenseFile(file);
        uploadFile(file, 'license');
      }
    }
  };

  const uploadFile = (file: File, type: 'selfie' | 'license') => {
    setUploadStatus((prevStatus) => ({ ...prevStatus, [type]: 'uploading' }));

    const uploadInterval = setInterval(() => {
      setProgress((prevProgress) => {
        const newProgress = {
          ...prevProgress,
          [type]: prevProgress[type] + 10,
        };

        if (newProgress[type] >= 100) {
          clearInterval(uploadInterval);
          const isError = Math.random() < 0.3;
          if (isError) {
            setUploadStatus((prevStatus) => ({
              ...prevStatus,
              [type]: 'failed',
            }));
          } else {
            setUploadStatus((prevStatus) => ({
              ...prevStatus,
              [type]: 'completed',
            }));
          }
        }
        return newProgress;
      });
    }, 500);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleRemoveFile = (type: 'selfie' | 'license') => {
    if (type === 'selfie') {
      setSelfieFile(null);
      setProgress((prevProgress) => ({ ...prevProgress, selfie: 0 }));
      setUploadStatus((prevStatus) => ({ ...prevStatus, selfie: 'idle' }));
    } else {
      setLicenseFile(null);
      setProgress((prevProgress) => ({ ...prevProgress, license: 0 }));
      setUploadStatus((prevStatus) => ({ ...prevStatus, license: 'idle' }));
    }
  };

  const handleRetryUpload = (type: 'selfie' | 'license') => {
    const file = type === 'selfie' ? selfieFile : licenseFile;
    if (file) {
      uploadFile(file, type);
    }
  };

  const handleButtonClick = (type: 'selfie' | 'license') => {
    if (type === 'selfie') {
      selfieInputRef.current?.click();
    } else {
      licenseInputRef.current?.click();
    }
  };

  const handleSendDriverLicense = () => {
    setLoading(true);
    if (licenseFile && selfieFile) {
      setFirst(selfieFile);
      setBack(licenseFile);
      setValue('selfie');
    }
  };

  useEffect(() => {
    if (
      uploadStatus.selfie === 'completed' &&
      uploadStatus.license === 'completed'
    ) {
      setDisabled(false);
    } else {
      setDisabled(true);
    }
  }, [uploadStatus]);

  return (
    <div className="flex flex-col w-full">
      <div className="w-full flex flex-col gap-3 mt-8">
        <h1 className="text-[18px] font-semibold">{t('DriverLicense')}</h1>

        {['selfie', 'license'].map((type) => (
          <div
            key={type}
            onDrop={(e) => handleDrop(e, type as 'selfie' | 'license')}
            onDragOver={handleDragOver}
            className={`border border-dashed flex flex-col items-center justify-center gap-4 rounded-lg p-4 text-center cursor-pointer ${
              uploadStatus[type as 'selfie' | 'license'] === 'idle'
                ? 'border-gray-300'
                : uploadStatus[type as 'selfie' | 'license'] === 'failed'
                  ? 'border-red-500'
                  : 'hidden'
            }`}
          >
            <input
              type="file"
              onChange={(e) =>
                handleFileChange(e, type as 'selfie' | 'license')
              }
              className="hidden"
              id={`upload-${type}`}
              accept="image/*"
              ref={type === 'selfie' ? selfieInputRef : licenseInputRef}
            />
            <Icon type="download" color="#000" />
            <label htmlFor={`upload-${type}`} className="block">
              {t('ChooseFile')}
              <span className="ml-1 font-bold text-[16px]">
                {type === 'selfie' ? 'Front' : 'Back'}
              </span>
            </label>
            <p className="text-[#525866]">{t('FileFormats')}</p>
            <Button
              title="Upload File"
              className="w-[160px] border !rounded-lg !border-[--gray-150] !text-[#525866]"
              onClick={() => handleButtonClick(type as 'selfie' | 'license')}
            />
          </div>
        ))}

        {['selfie', 'license'].map((type) => (
          <div
            key={`progress-${type}`}
            className={`${
              uploadStatus[type as 'selfie' | 'license'] !== 'idle'
                ? 'mt-2'
                : 'hidden'
            }`}
          >
            <div className="mt-2 flex justify-between items-center">
              {type === 'selfie' && selfieFile && (
                <div className="flex border rounded-xl px-5 py-3 items-center gap-2 w-full flex-col justify-between">
                  <div className="flex items-center gap-2 w-full justify-between">
                    <div className="flex items-center gap-4">
                      <Image
                        src="/File-format.svg"
                        alt="Selfie"
                        width={50}
                        height={50}
                        className="rounded-md"
                      />
                      <div className="flex flex-col">
                        <h1>Back side.jpg</h1>
                        {uploadStatus[type as 'selfie' | 'license'] ===
                          'completed' && (
                          <p className="text-[12px] text-green-500">
                            {t('Completed')}
                          </p>
                        )}
                        {uploadStatus[type as 'selfie' | 'license'] ===
                          'failed' && (
                          <p className="text-[12px] text-red-500">
                            {t('Failed')}
                          </p>
                        )}
                      </div>
                    </div>
                    {uploadStatus[type as 'selfie' | 'license'] === 'failed' ? (
                      <Button
                        onClick={() => handleRetryUpload('selfie')}
                        className="bg-red-500 text-white"
                        title="Try Again"
                      />
                    ) : (
                      <Button
                        onClick={() => handleRemoveFile('selfie')}
                        className=""
                        icon={
                          <Icon type="close" color="#000" className="w-7 h-7" />
                        }
                      />
                    )}
                  </div>
                  <div className="w-full">
                    {uploadStatus[type as 'selfie' | 'license'] ===
                      'uploading' && (
                      <>
                        <div className="w-full bg-gray-200 rounded-full">
                          <div
                            className="bg-blue-500 h-1 leading-none text-center text-white rounded-full"
                            style={{
                              width: `${
                                progress[type as 'selfie' | 'license']
                              }%`,
                            }}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
              {type === 'license' && licenseFile && (
                <div className="flex border rounded-xl px-5 py-3 items-center gap-2 w-full flex-col justify-between">
                  <div className="flex items-center gap-2 w-full justify-between">
                    <div className="flex items-center gap-4">
                      <Image
                        src="/File-format.svg"
                        alt="Driver License"
                        width={50}
                        height={50}
                        className="rounded-md"
                      />
                      <div className="flex flex-col">
                        <h1>Front side.jpg</h1>
                        {uploadStatus[type as 'selfie' | 'license'] ===
                          'completed' && (
                          <p className="text-[12px] text-green-500">
                            {t('Completed')}
                          </p>
                        )}
                        {uploadStatus[type as 'selfie' | 'license'] ===
                          'failed' && (
                          <p className="text-[12px] text-red-500">
                            {' '}
                            {t('Failed')}
                          </p>
                        )}
                      </div>
                    </div>
                    {uploadStatus[type as 'selfie' | 'license'] === 'failed' ? (
                      <Button
                        onClick={() => handleRetryUpload('license')}
                        className="bg-red-500 text-white"
                        title="Try Again"
                      />
                    ) : (
                      <Button
                        onClick={() => handleRemoveFile('license')}
                        className=""
                        icon={
                          <Icon type="close" color="#000" className="w-7 h-7" />
                        }
                      />
                    )}
                  </div>
                  <div className="w-full">
                    {uploadStatus[type as 'selfie' | 'license'] ===
                      'uploading' && (
                      <>
                        <div className="w-full bg-gray-200 rounded-full">
                          <div
                            className="bg-blue-500 h-1 leading-none text-center text-white rounded-full"
                            style={{
                              width: `${
                                progress[type as 'selfie' | 'license']
                              }%`,
                            }}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        <Button
          title="Start"
          className="bg-[--black-100] !rounded-lg w-full h-[55px]"
          onClick={handleSendDriverLicense}
          disabled={disabled}
          isLoading={loading}
        />
      </div>
    </div>
  );
};
