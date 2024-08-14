import { EditAgain } from "./edit";
import { ProfileHeader } from "./profile-header";

export const Parameter = () => {
  return (
    <div className="w-full flex flex-col gap-3">
      <ProfileHeader />
      <EditAgain />
    </div>
  );
};
