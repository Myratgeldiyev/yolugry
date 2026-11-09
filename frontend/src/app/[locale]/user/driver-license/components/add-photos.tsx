import { Button } from '@/app/[locale]/components/button';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
interface P {
  setValue: (val: string) => void;
}
export const AddPhotos = ({ setValue }: P) => {
  const t = useTranslations('IndexPage');
  return (
    <div className="flex flex-col w-full">
      {/* Content */}
      <div className="w-full flex flex-col gap-3 mt-8">
        <div className="w-full px-12">
          <Image
            src="/driver-photo.svg"
            alt="driver"
            width={120}
            height={120}
            className="w-full"
          />
        </div>
        <div className="flex flex-col gap-1 mt-2">
          <h3 className="font-semibold text-[16px]">
            {t('VerificationIsSimple')}{' '}
          </h3>
          <p>{t('UploadDrivingLicensePhoto')}</p>
          <p>{t('UploadYourPhoto')}</p>
        </div>
        <Button
          title={t('Start')}
          className="bg-[--black-100] !rounded-lg w-full h-[55px]"
          onClick={() => setValue('upload')}
        />
      </div>
    </div>
  );
};
