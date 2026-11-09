import { Container } from '@/shared/ui/container';
import { Sidebar } from '@/widgets/sidebar';
import { FillTripInfo } from './components/fill-trip-info';

export default function AddTripPage() {
  return (
    <Container>
      <div className=" w-full flex gap-x-5 mb-5  lg:mt-20  pt-5 ">
        <Sidebar />

        <div className="w-full bg-white lg:max-h-[630px] px-6 py-3 rounded-3xl lg:mt-0 lg:w-[55%] flex flex-col ">
          <FillTripInfo />
        </div>
      </div>
    </Container>
  );
}
