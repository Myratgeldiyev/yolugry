import { BaseSkeleton } from "@/shared/ui/loading-skeleton";

export const LoadingTripCard = () => {
  return (
    <div className="w-full flex flex-col gap-3 mt-5">
      <BaseSkeleton className="h-[170px] w-full rounded-xl" />
      <BaseSkeleton className="h-[170px] w-full rounded-xl" />
      <BaseSkeleton className="h-[170px] w-full rounded-xl" />
      <BaseSkeleton className="h-[170px] w-full rounded-xl" />
    </div>
  );
};
