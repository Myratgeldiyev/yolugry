import { TripInfo } from '@/app/[locale]/components/trip-info';
import { Container } from '@/shared/ui/container';
import { Sidebar } from '@/widgets/sidebar';

export default function TripInfoPage() {
  return (
    <Container>
      <div className=" w-full flex gap-x-5   lg:mt-20 lg:pt-10">
        <div className="w-[25%] hidden lg:flex"></div>
        <div className="w-full lg:w-[45%] lg:overflow-y-none overflow-y-scroll left-0 bottom-0 fixed lg:static lg:h-auto h-[calc(100vh)] lg:max-h-[850px] lg:max-h-[800px] lg:shadow-md flex flex-col bg-white lg:rounded-3xl py-8 px-7">
          <TripInfo />
        </div>
      </div>
    </Container>
  );
}
