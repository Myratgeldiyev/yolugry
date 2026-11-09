'use client';

import NextError from 'next/error';
import { useEffect } from 'react';

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html>
      <body>
        {/* App Router does not expose status codes for errors, so pass 0. */}
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
