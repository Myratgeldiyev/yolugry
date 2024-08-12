import { Suspense } from "react";
import { Banner } from "./components/banner";
import { ServiceAd } from "./components/service-ad";

export default function Home() {
  return (
    <Suspense>
      <main className="w-full flex gap-y-12 md:mt-20 flex-col relative">
        <Banner />
        <div className="w-full mt-[250px]">
          <ServiceAd />
        </div>
      </main>
    </Suspense>
  );
}
