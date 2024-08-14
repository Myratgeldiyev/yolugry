import { Container } from "@/shared/ui/container";
import { Sidebar } from "@/widgets/sidebar";
import { Notifications } from "./components";
import { Suspense } from "react";

export default function NotificationsPage() {
  return (
    <Container>
      <div className=" w-full flex gap-x-5 mb-5  lg:mt-20  pt-5 lg:pt-10">
        <Sidebar />
        <Suspense>
          <div className="w-full lg:w-[45%] lg:overflow-y-none overflow-y-scroll max-h-[850px] lg:min-h-screen shadow-md flex flex-col bg-white rounded-3xl py-8 px-7">
            <Notifications />
          </div>
        </Suspense>
      </div>
    </Container>
  );
}
