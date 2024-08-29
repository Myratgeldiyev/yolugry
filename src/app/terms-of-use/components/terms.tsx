"use client";

import { getTerms } from "@/services/settings/api";
import { ITerms } from "@/services/settings/interfaces";
import React from "react";

export const TermsOfUse = () => {
  const [terms, setTerms] = React.useState<ITerms | null>(null);

  React.useEffect(() => {
    getTerms().then((res) => setTerms(res));
  }, []);

  if (!terms) {
    return <></>;
  }

  return (
    <div className="w-full flex flex-col gap-3 h-auto bg-transparent">
      <div
        className=""
        key={terms.id}
        dangerouslySetInnerHTML={{ __html: terms.description }}
      />
    </div>
  );
};
