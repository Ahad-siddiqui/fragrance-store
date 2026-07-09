'use client';

// Client-side defense-in-depth for /admin and /account: middleware.ts
// already redirects based on the session-hint cookie, but that cookie can
// be stale (e.g. session revoked server-side). This re-checks against the
// real session once hydration finishes and bounces if it's missing/wrong role.
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';

interface RequireAuthProps {
  children: React.ReactNode;
  roles?: string[];
}

export function RequireAuth({ children, roles }: RequireAuthProps) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  const isAuthorized = !!user && (!roles || roles.includes(user.role));

  useEffect(() => {
    if (!isHydrated) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (roles && !roles.includes(user.role)) {
      router.replace('/');
    }
  }, [isHydrated, user, roles, router]);

  if (!isHydrated || !isAuthorized) {
    return null;
  }

  return <>{children}</>;
}
