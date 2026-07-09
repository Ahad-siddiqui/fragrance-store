'use client';

// Auth layout — centered card shared by login/register/forgot-password/
// reset-password/verify-otp/verify-email, and the one place GoogleOAuthProvider
// needs to wrap so GoogleLoginButton works on every auth page.
import { GoogleOAuthProvider } from '@react-oauth/google';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const content = (
    <div className="flex min-h-screen items-center justify-center bg-secondary px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-border bg-background p-8 shadow-sm">
        {children}
      </div>
    </div>
  );

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!googleClientId) return content;

  return <GoogleOAuthProvider clientId={googleClientId}>{content}</GoogleOAuthProvider>;
}
