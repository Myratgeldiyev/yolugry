import { Icon } from '@/app/[locale]/components/icon';
import useUserStore from '@/shared/store/user/userStore';
import clsx from 'clsx';
import { useLocale } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';

interface P {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const LangDropDown = ({ isOpen, setIsOpen }: P) => {
  const [isPending, startTransition] = useTransition();
  const pathname = usePathname();
  const router = useRouter();
  const localActive = useLocale();
  const userUpdate = useUserStore((state) => state.updateUserPartially);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const onSelectChange = (name: string) => {
    const nextLocale = name;
    const lang = new FormData();
    lang.append('language', name);
    userUpdate(lang);

    const url = new URL(window.location.href);
    url.pathname = `/${nextLocale}/${pathname.split('/').slice(2).join('/')}`;

    startTransition(() => {
      router.replace(url.toString());
    });
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target as Node)
    ) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  });

  // Opening starts the animation immediately; closing keeps it for 300 ms
  // so the exit transition can play.
  if (isOpen && !isAnimating) setIsAnimating(true);
  useEffect(() => {
    if (isOpen) return;
    const timeout = setTimeout(() => setIsAnimating(false), 300);
    return () => clearTimeout(timeout);
  }, [isOpen]);

  return (
    <div className="flex flex-col relative" ref={dropdownRef}>
      <p
        className="w-full px-2 py-1 text-white uppercase flex gap-2 items-center rounded-xl transition-all duration-200 ease-in-out hover:bg-black/25 hover:bg-opacity-50 cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Icon type="language" color="white" className="w-5 h-5" /> {localActive}
      </p>

      <div
        className={clsx(
          'bg-white absolute top-[40px] px-1 rounded-lg py-2 shadow-md left-0 flex flex-col transition-all duration-300 ease-in-out overflow-hidden',
          isOpen
            ? 'max-h-[300px] opacity-100 translate-y-0'
            : 'max-h-0 opacity-0 -translate-y-4',
        )}
        style={{
          transitionProperty: 'max-height, opacity, transform',
        }}
      >
        {isAnimating && (
          <>
            <p
              onClick={() => onSelectChange('en')}
              className={clsx(
                'w-full px-2 py-1 cursor-pointer flex items-center gap-2',
                { 'bg-[#E4E4E4] rounded-md': localActive === 'en' },
              )}
            >
              <Icon type="en-flag" />
              EN
            </p>
            <p
              onClick={() => onSelectChange('ru')}
              className={clsx(
                'w-full px-2 py-1 cursor-pointer flex items-center gap-2',
                { 'bg-[#E4E4E4] rounded-md': localActive === 'ru' },
              )}
            >
              <Icon type="ru-flag" />
              RU
            </p>
            <p
              onClick={() => onSelectChange('tk')}
              className={clsx(
                'w-full px-2 py-1 cursor-pointer flex items-center gap-2',
                { 'bg-[#E4E4E4] rounded-md': localActive === 'tk' },
              )}
            >
              <Icon type="tm-flag" />
              TK
            </p>
          </>
        )}
      </div>
    </div>
  );
};
