import { BaseSkeleton } from "@/shared/ui/loading-skeleton";

export const Loading = () => {
  return (
    <div className="w-full h-screen">
      <BaseSkeleton className="w-full h-full rounded-3xl" />
    </div>
  );
};
