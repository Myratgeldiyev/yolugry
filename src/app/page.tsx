import { Suspense } from "react";
import { Banner } from "./components/banner";
import { ServiceAd } from "./components/service-ad";
import { Footer } from "@/widgets/footer";
import Notification from "./components/notification";
import { Container } from "@/shared/ui/container";
import { BaseSkeleton } from "@/shared/ui/loading-skeleton";
import Loading from "./loading";
import { MobLayout } from "@/widgets/mobile-header";

export default function Home() {
  return (
    <Suspense>
      <MobLayout>
        <main className="w-full flex gap-y-12 h-[calc(100vh-10vh)] md:mt-20 flex-col relative">
          <Banner />
          <Notification />
          <Footer />
        </main>
      </MobLayout>
    </Suspense>
  );
}
