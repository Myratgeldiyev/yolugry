import { Container } from '@/shared/ui/container';
import { Sidebar } from '@/widgets/sidebar';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Premium } from './components/premium';
import { Icon } from '@/app/[locale]/components/icon';
import { pageMetadata } from '@/shared/lib/seo';

export const generateMetadata = pageMetadata('/premium');

export default function PremiumPage() {
  const ui = useTranslations('UI');
  return (
    <Container>
      <div className=" w-full flex gap-x-5 mb-5  lg:mt-20  pt-5 lg:pt-10">
        <Sidebar />
        <div className="w-full absolute justify-between top-0 bg-white left-0 py-3 px-5 flex items-center lg:hidden ">
          <Link href="/" className=" " aria-label={ui('back')}>
            <Icon
              type="narrow-right"
              color="#000"
              className="rotate-180 w-7 h-7"
            />
          </Link>
        </div>
        <div className="w-full lg:mt-0 lg:w-[45%]   lg:max-h-auto  md:shadow-m flex flex-col md:bg-white rounded-3xl py-8 px-3 lg:px-7">
          <Premium />
        </div>
      </div>
    </Container>
  );
}
