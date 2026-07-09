'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginFormValues } from '../schemas';
import { useLogin } from '../hooks';
import { getApiError } from '@/lib/api-error';
import { GoogleLoginButton } from './GoogleLoginButton';
import { FacebookLoginButton } from './FacebookLoginButton';

const ADMIN_ROLES = ['super_admin', 'admin', 'manager'];

// Only ever redirect to a same-site relative path. `from` is attacker
// controllable (it's a URL query param), so a value like
// `https://evil.com` or `//evil.com` must never be honored — that would be
// an open redirect straight out of the login form.
function safeRedirectPath(path: string | null): string | null {
  if (!path) return null;
  if (!path.startsWith('/') || path.startsWith('//')) return null;
  return path;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useLogin();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    login.mutate(values, {
      onSuccess: (res) => {
        // Send the user back to wherever they were trying to go (e.g. an
        // /admin route the middleware bounced them from), otherwise land
        // staff on the dashboard and everyone else on the storefront.
        const from = safeRedirectPath(searchParams.get('from'));
        const isStaff = ADMIN_ROLES.includes(res.data.user.role);
        router.push(from ?? (isStaff ? '/admin' : '/'));
      },
      onError: (error) => {
        const apiError = getApiError(error);
        if (apiError.code === 'EMAIL_NOT_VERIFIED') {
          router.push(`/verify-otp?email=${encodeURIComponent(values.email)}`);
          return;
        }
        setServerError(apiError.message);
      },
    });
  });

  const busy = isSubmitting || login.isPending;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? 'email-error' : undefined}
          {...register('email')}
        />
        {errors.email && (
          <p id="email-error" className="text-sm text-red-600">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <Link href="/forgot-password" className="text-sm text-muted-foreground hover:text-foreground">
            Forgot password?
          </Link>
        </div>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
          aria-invalid={!!errors.password}
          aria-describedby={errors.password ? 'password-error' : undefined}
          {...register('password')}
        />
        {errors.password && (
          <p id="password-error" className="text-sm text-red-600">
            {errors.password.message}
          </p>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="h-4 w-4 rounded border-border" {...register('rememberMe')} />
        Remember me
      </label>

      {serverError && (
        <p role="alert" className="text-sm text-red-600">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity disabled:opacity-60"
      >
        {busy ? 'Signing in…' : 'Sign in'}
      </button>

      <div className="relative py-2 text-center text-xs text-muted-foreground">
        <span className="bg-background px-2">or continue with</span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <GoogleLoginButton />
        <FacebookLoginButton />
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="font-medium text-foreground underline underline-offset-4">
          Create one
        </Link>
      </p>
    </form>
  );
}
