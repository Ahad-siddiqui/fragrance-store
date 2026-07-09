import type { Metadata } from 'next';
import { ResetPasswordForm } from '@/features/auth/components';

export const metadata: Metadata = { title: 'Reset password' };

interface ResetPasswordPageProps {
  searchParams: Promise<{ email?: string; token?: string }>;
}

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const { email, token } = await searchParams;

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-xl font-semibold">Set a new password</h1>
      </div>
      <ResetPasswordForm email={email ?? ''} token={token ?? ''} />
    </div>
  );
}
