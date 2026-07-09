'use client';

// Runs the silent session-restore (see useAuthBootstrap) once near the root
// of the app so a returning user with a valid refresh-token cookie doesn't
// have to log in again after a full page reload.
import { useAuthBootstrap } from '@/features/auth/hooks';
import { useCartMergeOnLogin } from '@/features/cart/hooks';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  useAuthBootstrap();
  useCartMergeOnLogin();
  return <>{children}</>;
}
