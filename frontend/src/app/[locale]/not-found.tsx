import { Button } from '@/app/[locale]/components/button';
import { Container } from '@/shared/ui/container';
import { getLocale, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';

export default async function NotFound() {
  const t = await getTranslations('NotFound');
  const locale = await getLocale();
  return (
    <Container>
      <div className="flex flex-col items-center justify-center gap-4 text-center min-h-[70vh] lg:mt-20">
        <Image
          src="/not-foundcar.svg"
          alt=""
          width={320}
          height={200}
          className="w-[70%] max-w-[320px]"
        />
        <h1 className="text-[26px] lg:text-[36px] font-semibold">
          {t('Title')}
        </h1>
        <p className="text-(--gray-150) max-w-[420px]">{t('Text')}</p>
        <Link href={`/${locale}`}>
          <Button
            title={t('Home')}
            className="bg-(--black-100) rounded-lg! px-8"
          />
        </Link>
      </div>
    </Container>
  );
}
