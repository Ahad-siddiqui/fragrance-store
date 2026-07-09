'use client';

// Link-based email verification landing page. Reads email/token as props
// (passed down from the Server Component page, not useSearchParams) so this
// component needs no Suspense boundary. Auto-submits on mount.
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useVerifyEmail } from '@/features/auth/hooks';
import { getApiError } from '@/lib/api-error';

interface VerifyEmailClientProps {
  email: string;
  token: string;
}

export function VerifyEmailClient({ email, token }: VerifyEmailClientProps) {
  const router = useRouter();
  const verifyEmail = useVerifyEmail();
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!email || !token) {
      setStatus('error');
      setMessage('This verification link is invalid.');
      return;
    }
    verifyEmail.mutate(
      { email, token },
      {
        onSuccess: () => {
          setStatus('success');
          setTimeout(() => router.push('/'), 1500);
        },
        onError: (error) => {
          setStatus('error');
          setMessage(getApiError(error).message);
        },
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email, token]);

  return (
    <div className="space-y-4 text-center">
      <h1 className="text-xl font-semibold">Verifying your email</h1>
      {status === 'verifying' && <p className="text-sm text-muted-foreground">One moment…</p>}
      {status === 'success' && <p className="text-sm text-green-600">Email verified! Redirecting…</p>}
      {status === 'error' && (
        <>
          <p className="text-sm text-red-600">{message}</p>
          <Link href="/login" className="text-sm font-medium text-foreground underline underline-offset-4">
            Back to sign in
          </Link>
        </>
      )}
    </div>
  );
}
