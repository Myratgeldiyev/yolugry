'use client';
import { GOOGLE_CLIENT_ID } from '@/shared/config/env';
import Script from 'next/script';
import React from 'react';

interface GoogleCredentialResponse {
  credential: string;
}

interface GoogleIdentity {
  accounts: {
    id: {
      initialize: (config: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
      }) => void;
      renderButton: (element: HTMLElement, options: object) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

/** "Continue with Google" via Google Identity Services. Hidden when no client ID is set. */
export const GoogleButton = ({
  onCredential,
  locale,
}: {
  onCredential: (idToken: string) => void;
  locale: string;
}) => {
  const container = React.useRef<HTMLDivElement>(null);
  const callback = React.useRef(onCredential);
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    callback.current = onCredential;
  }, [onCredential]);

  React.useEffect(() => {
    const google = window.google;
    if (!loaded || !google || !container.current) return;
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (response) => callback.current(response.credential),
    });
    google.accounts.id.renderButton(container.current, {
      theme: 'outline-solid',
      size: 'large',
      shape: 'pill',
      text: 'continue_with',
      width: 340,
      locale,
    });
  }, [loaded, locale]);

  if (!GOOGLE_CLIENT_ID) return null;

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setLoaded(true)}
      />
      <div ref={container} className="flex justify-center min-h-[44px]" />
    </>
  );
};
