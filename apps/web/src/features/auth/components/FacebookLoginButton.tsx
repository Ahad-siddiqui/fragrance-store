'use client';

// Loads the Facebook JS SDK on demand, runs the login popup, and forwards
// the resulting access token to our backend, which verifies it against the
// Graph API server-side (see config/oauth.ts).
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { useFacebookLogin } from '../hooks';
import { getApiError } from '@/lib/api-error';

declare global {
  interface Window {
    FB?: {
      init: (options: Record<string, unknown>) => void;
      login: (
        callback: (response: { authResponse?: { accessToken: string } }) => void,
        options: { scope: string },
      ) => void;
    };
  }
}

let sdkLoadPromise: Promise<void> | null = null;

function loadFacebookSdk(appId: string): Promise<void> {
  if (window.FB) return Promise.resolve();
  if (sdkLoadPromise) return sdkLoadPromise;

  sdkLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://connect.facebook.net/en_US/sdk.js';
    script.async = true;
    script.onload = () => {
      window.FB?.init({ appId, cookie: true, xfbml: false, version: 'v20.0' });
      resolve();
    };
    script.onerror = () => reject(new Error('Failed to load the Facebook SDK'));
    document.body.appendChild(script);
  });

  return sdkLoadPromise;
}

export function FacebookLoginButton() {
  const router = useRouter();
  const facebookLogin = useFacebookLogin();
  const [isLoading, setIsLoading] = useState(false);
  const appId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;

  const handleClick = useCallback(async () => {
    if (!appId) return;
    setIsLoading(true);
    try {
      await loadFacebookSdk(appId);
      window.FB?.login(
        (response) => {
          const accessToken = response.authResponse?.accessToken;
          if (!accessToken) {
            setIsLoading(false);
            return;
          }
          facebookLogin.mutate(
            { accessToken },
            {
              onSuccess: () => router.push('/'),
              onError: (error) => {
                // eslint-disable-next-line no-console
                console.error(getApiError(error).message);
              },
              onSettled: () => setIsLoading(false),
            },
          );
        },
        { scope: 'public_profile,email' },
      );
    } catch {
      setIsLoading(false);
    }
  }, [appId, facebookLogin, router]);

  if (!appId) return null;

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isLoading}
      className="w-full rounded-md border border-border bg-[#1877F2] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
    >
      {isLoading ? 'Connecting…' : 'Continue with Facebook'}
    </button>
  );
}
