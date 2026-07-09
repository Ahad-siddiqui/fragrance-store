'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { otpSchema, type OtpFormValues } from '../schemas';
import { useVerifyOtp, useResendOtp } from '../hooks';
import { getApiError } from '@/lib/api-error';

interface OtpFormProps {
  email: string;
}

export function OtpForm({ email }: OtpFormProps) {
  const router = useRouter();
  const verifyOtp = useVerifyOtp();
  const resendOtp = useResendOtp();
  const [serverError, setServerError] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
  });

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    verifyOtp.mutate(
      { email, otp: values.otp },
      {
        onSuccess: () => router.push('/'),
        onError: (error) => setServerError(getApiError(error).message),
      },
    );
  });

  const handleResend = () => {
    setServerError(null);
    setResendMessage(null);
    resendOtp.mutate(
      { email },
      { onSuccess: (res) => setResendMessage(res.message) },
    );
  };

  const busy = isSubmitting || verifyOtp.isPending;

  if (!email) {
    return <p className="text-sm text-red-600">Missing email address. Please register or log in again.</p>;
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <p className="text-sm text-muted-foreground">
        We sent a 6-digit code to <strong className="text-foreground">{email}</strong>. It also works via the link in
        that email.
      </p>

      <div className="space-y-1.5">
        <label htmlFor="otp" className="text-sm font-medium">
          Verification code
        </label>
        <input
          id="otp"
          type="text"
          inputMode="numeric"
          maxLength={6}
          autoComplete="one-time-code"
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-center text-lg tracking-[0.5em] outline-none focus:ring-2 focus:ring-accent"
          aria-invalid={!!errors.otp}
          {...register('otp')}
        />
        {errors.otp && <p className="text-sm text-red-600">{errors.otp.message}</p>}
      </div>

      {serverError && (
        <p role="alert" className="text-sm text-red-600">
          {serverError}
        </p>
      )}
      {resendMessage && <p className="text-sm text-green-600">{resendMessage}</p>}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
      >
        {busy ? 'Verifying…' : 'Verify email'}
      </button>

      <button
        type="button"
        onClick={handleResend}
        disabled={resendOtp.isPending}
        className="w-full text-center text-sm text-muted-foreground underline underline-offset-4 disabled:opacity-60"
      >
        {resendOtp.isPending ? 'Sending…' : "Didn't get a code? Resend"}
      </button>
    </form>
  );
}
