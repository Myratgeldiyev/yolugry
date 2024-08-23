import { Suspense } from "react";
import { Banner } from "./components/banner";
import { ServiceAd } from "./components/service-ad";
import { Footer } from "@/widgets/footer";

export default function Home() {
  return (
    <Suspense>
      <main className="w-full flex gap-y-12 h-[calc(100vh-10vh)] md:mt-20 flex-col relative">
        <Banner />
        <Footer />
      </main>
    </Suspense>
  );
}
