import { BaseSkeleton } from '@/shared/ui/loading-skeleton';

export const Loading = () => {
  return (
    <div className="w-full flex flex-col h-screen">
      <BaseSkeleton className="w-full h-full rounded-3xl" />
    </div>
  );
};
