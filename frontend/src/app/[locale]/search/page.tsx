import { Suspense } from 'react';
import { MainSearch } from '../components/main-search';
import { pageMetadata } from '@/shared/lib/seo';

export const generateMetadata = pageMetadata('/search');

export default function SearchPage() {
  return (
    <Suspense>
      <div className="h-screen w-full">
        <div className="w-full bg-[--orange-50] mt-20 pb-5">
          <MainSearch className="!static" />
        </div>
        {/* <SearchHistory /> */}
      </div>
    </Suspense>
  );
}
