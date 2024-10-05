'use client';

import { getTerms } from '@/services/settings/api';
import { ITerms } from '@/services/settings/interfaces';
import { BaseSkeleton } from '@/shared/ui/loading-skeleton';
import React from 'react';

export const TermsOfUse = () => {
  const [terms, setTerms] = React.useState<ITerms | null>(null);
  const [loading, setLoading] = React.useState<boolean>(true);
  React.useEffect(() => {
    getTerms().then((res) => setTerms(res));
  }, []);
  React.useEffect(() => {
    if (terms) {
      setLoading(false);
    }
  }, [terms]);
  if (!terms) {
    return <></>;
  }

  return (
    <div className="w-full flex flex-col gap-3 h-auto bg-transparent">
      {loading ? (
        <div className="w-full flex flex-col gap-3 min-h-screen">
          <BaseSkeleton className="w-[80%] !h-8" />
          <BaseSkeleton className="w-[80%] !h-8" />
          <BaseSkeleton className="w-[80%] !h-8" />
          <BaseSkeleton className="w-[80%] !h-8" />
        </div>
      ) : (
        <div
          className=""
          key={terms.id}
          dangerouslySetInnerHTML={{ __html: terms.description }}
        />
      )}
    </div>
  );
};
