'use client';
import { Container } from '@/shared/ui/container';
import { useTranslations } from 'next-intl';
import Image from 'next/image';

export default function MessagesPage() {
  const t = useTranslations('IndexPage');
  return (
    <Container>
      <div className="w-full flex flex-col h-screen items-center justify-center lg:pt-[100px]">
        <div className="flex w-full bg-white lg:bg-transparent flex-col h-full items-center justify-center">
          <Image
            src="/chats.svg"
            alt="chat"
            className="w-full lg:w-[50%]"
            width={120}
            height={120}
          />
          <h1 className="text-[22px] lg:text-[36px] font-semibold text-center">
            {t('Soon')}
          </h1>
        </div>
      </div>
    </Container>
  );
}
