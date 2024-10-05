import { BaseSkeleton } from '@/shared/ui/loading-skeleton';

export const Loading = () => {
  return (
    <div className="w-full flex flex-col gap-3 mt-5 ">
      <BaseSkeleton className="w-full min-h-[200px] rounded-2xl" />
      <BaseSkeleton className="w-full min-h-[200px] rounded-2xl" />
      <BaseSkeleton className="w-full min-h-[200px] rounded-2xl" />
    </div>
  );
};
