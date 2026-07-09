'use client';

// Renders Google's own button and forwards the returned ID token to our
// backend, which verifies it server-side (see config/oauth.ts). No OAuth
// redirect handling lives on our server — Google's SDK does all of that.
import { GoogleLogin } from '@react-oauth/google';
import { useRouter } from 'next/navigation';
import { useGoogleLogin } from '../hooks';
import { getApiError } from '@/lib/api-error';

export function GoogleLoginButton() {
  const router = useRouter();
  const googleLogin = useGoogleLogin();

  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
    return null;
  }

  return (
    <div className="flex justify-center">
      <GoogleLogin
        onSuccess={(credentialResponse) => {
          if (!credentialResponse.credential) return;
          googleLogin.mutate(
            { idToken: credentialResponse.credential },
            {
              onSuccess: () => router.push('/'),
              onError: (error) => {
                // eslint-disable-next-line no-console
                console.error(getApiError(error).message);
              },
            },
          );
        }}
        onError={() => {
          // eslint-disable-next-line no-console
          console.error('Google sign-in failed');
        }}
        useOneTap={false}
        width="100%"
      />
    </div>
  );
}
