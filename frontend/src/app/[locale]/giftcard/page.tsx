import { useTranslations } from 'next-intl';
import { Container } from '@/shared/ui/container';
import { Sidebar } from '@/widgets/sidebar';
import Link from 'next/link';
import { Icon } from '../components/icon';
import { GiftCard } from './components/gift-card';

export default function GiftCardPage() {
  const ui = useTranslations('UI');
  return (
    <Container>
      <div className=" w-full flex gap-x-5 mb-5  lg:mt-20  pt-5 lg:pt-10">
        <Sidebar />
        <div className="w-full absolute justify-between top-0 bg-white left-0 p-3 flex items-center lg:hidden ">
          <Link href="/parameter" className=" " aria-label={ui('back')}>
            <Icon
              type="narrow-right"
              color="#000"
              className="rotate-180 w-7 h-7"
            />
          </Link>
          <h3 className="font-semibold">{ui('profile')}</h3>
          <h3 className="text-white">{ui('profile')}</h3>
        </div>
        <div className="w-full mt-10 lg:mt-0 lg:w-[45%] lg:overflow-y-none   flex flex-col ">
          <GiftCard />
        </div>
      </div>
    </Container>
  );
}
