import type { Metadata } from 'next';
import { RegisterForm } from '@/features/auth/components';

export const metadata: Metadata = { title: 'Create an account' };

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-xl font-semibold">Create your account</h1>
        <p className="text-sm text-muted-foreground">Join Maison for early access and rewards</p>
      </div>
      <RegisterForm />
    </div>
  );
}
