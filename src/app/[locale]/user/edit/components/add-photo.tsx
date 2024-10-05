import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';
import useUserStore from '@/shared/store/user/userStore';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React from 'react';
interface P {
  img: string | undefined;
  setIsOpen: (val: boolean) => void;
}
export const AddPhoto = ({ img, setIsOpen }: P) => {
  const t = useTranslations('IndexPage');
  const [currentImg, setCurrentImg] = React.useState<string | undefined>(() => {
    return localStorage.getItem('userImage') || img || '/user-avatar.svg';
  });
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
  const [disabled, setDisabled] = React.useState<boolean>(true);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [file, setFile] = React.useState<File | null>(null);
  const [btnText, setBtnText] = React.useState<string>(t('Add'));
  const updateUserPartially = useUserStore(
    (state) => state.updateUserPartially,
  );
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = () => {
        const imageData = reader.result as string;
        setSelectedImage(imageData);
        localStorage.setItem('userImage', imageData);
      };
      reader.readAsDataURL(file);
      setFile(file);
    }
  };

  const saveNewValue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (file) {
      setLoading(true);
      const formData = new FormData();
      formData.append('avatar', file);

      try {
        await updateUserPartially(formData);
        setLoading(false);
        setIsOpen(false);
      } catch (error) {
        console.error('Error updating user:', error);
        setLoading(false);
      }
    } else {
      console.error('File is null or undefined');
    }
  };

  React.useEffect(() => {
    if (selectedImage) {
      setDisabled(false);
      setCurrentImg(selectedImage);
    } else if (!selectedImage) {
      setCurrentImg(img);
    }
  }, [selectedImage, img]);

  React.useEffect(() => {
    if (img) {
      setBtnText(t('Edit'));
    }
  }, [img, setBtnText, t]);

  // Optionally clear localStorage on component unmount or photo update
  React.useEffect(() => {
    return () => {
      // localStorage.removeItem('userImage') // Uncomment to clear cache on unmount
    };
  }, []);

  return (
    <form
      onSubmit={saveNewValue}
      className="w-full top-0 overflow-y-none flex justify-center items-center min-h-screen md:pt-20 fixed z-10 inset-0 backdrop-blur-sm"
    >
      <div className="lg:w-[30%] py-4 px-9 !bg-white z-50 flex flex-col self-center h-full border-r border-l ">
        <div className="flex w-full justify-between items-center ">
          <h1 className="text-[36px] font-semibold ">{t('AddPhoto')}</h1>
          <Button
            icon={<Icon type="close" className="w-7 h-7" />}
            onClick={() => setIsOpen(false)}
          />
        </div>
        <div className="flex flex-col w-full items-center justify-center mt-5">
          <div className="relative flex flex-col justify-center mt-2 mb-5">
            <Image
              src={currentImg || '/user-avatar.svg'}
              alt="user"
              width={120}
              height={120}
              className="w-[180px] h-[180px] rounded-full border "
            />
            <input
              ref={inputRef}
              type="file"
              placeholder=""
              className={clsx(
                'w-full hidden text-[--green-200] rounded-md border border-[--green-200] p-2 outline-none',
              )}
              onChange={handleFileChange}
            />

            <Button
              title={btnText}
              className="w-[130px] border !border-[--gray-50] !absolute bottom-[-20px] right-6 bg-white font-semibold h-[50px] text-[18px] !text-black shadow-md !rounded-2xl"
              icon={<Icon type="camera" className="" color="#000" />}
              onClick={() => inputRef.current?.click()}
            />
          </div>
        </div>

        <Button
          title={t('Save')}
          onClick={saveNewValue}
          disabled={disabled}
          isLoading={loading}
          className="w-full bg-[--orange-50] text-[16px]  !rounded-xl mt-10 font-semibold "
        />
      </div>
    </form>
  );
};
