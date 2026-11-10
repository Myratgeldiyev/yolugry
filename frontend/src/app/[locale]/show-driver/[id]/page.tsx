import { useTranslations } from 'next-intl';
import { Icon } from '@/app/[locale]/components/icon';
import { Container } from '@/shared/ui/container';
import { Sidebar } from '@/widgets/sidebar';
import Link from 'next/link';
import { ShowDriver } from '../components/show-driver';

export default function ShowDriverPage() {
  const ui = useTranslations('UI');
  return (
    <Container>
      <div className=" w-full flex gap-x-5 mb-5  lg:mt-20  pt-5 lg:pt-10">
        <div className="w-[25%] hidden lg:flex"></div>
        <div className="w-full absolute justify-between top-0 bg-white left-0 p-3 flex items-center lg:hidden ">
          <Link href="/parameter" className=" ">
            <Icon
              type="narrow-right"
              color="#000"
              className="rotate-180 w-7 h-7"
            />
          </Link>
          <h3 className="font-semibold ml-2">{ui('profile')}</h3>
          <h3 className="text-white">{ui('profile')}</h3>
        </div>
        <div className="w-full mt-10 lg:mt-0 lg:w-[45%] lg:overflow-y-none overflow-y-scroll max-h-[850px] lg:min-h-screen shadow-md flex flex-col bg-white rounded-3xl py-8 px-7">
          <ShowDriver />
        </div>
      </div>
    </Container>
  );
}
