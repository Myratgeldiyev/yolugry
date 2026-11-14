import { Suspense } from 'react';
import { Footer } from '@/widgets/footer';
import { Container } from '@/shared/ui/container';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import Loading from './loading';
import { MobLayout } from '@/widgets/mobile-header';
import { Banner } from './components/banner';
import { pageMetadata } from '@/shared/lib/seo';

export const generateMetadata = pageMetadata('');

export default function Home() {
  return (
    <Suspense>
      <MobLayout>
        <main className="w-full flex gap-y-12 h-[calc(100vh-9vh)] md:mt-20 flex-col relative">
          <Banner />
          <Footer />
        </main>
      </MobLayout>
    </Suspense>
  );
}
