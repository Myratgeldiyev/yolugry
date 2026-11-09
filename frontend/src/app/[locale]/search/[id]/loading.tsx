import { Container } from '@/shared/ui/container';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';

export default function Loading() {
  return (
    <div className="w-full min-h-screen">
      <div className="w-full  mt-7  pb-5 hidden lg:flex flex-col"></div>
      <Container>
        <div className="flex  lg:mt-[120px] fixed lg:static left-0  h-screen z-30 w-full gap-x-8">
          <BaseSkeleton className="lg:max-h-[200px] xl:w-[30%] " />
          <BaseSkeleton className="w-full lg:w-[45%] min-h-screen lg:h-[calc(100vh-50vh)] lg:min-h-auto lg:max-h-[calc(100vh-50vh)] " />
        </div>
      </Container>
    </div>
  );
}
