import type { Metadata } from 'next';
import { OtpForm } from '@/features/auth/components';

export const metadata: Metadata = { title: 'Verify your email' };

interface VerifyOtpPageProps {
  searchParams: Promise<{ email?: string }>;
}

export default async function VerifyOtpPage({ searchParams }: VerifyOtpPageProps) {
  const { email } = await searchParams;

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-xl font-semibold">Check your inbox</h1>
      </div>
      <OtpForm email={email ?? ''} />
    </div>
  );
}
