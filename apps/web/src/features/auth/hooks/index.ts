'use client';

// Auth feature hooks — TanStack Query owns server state (session, /auth/me);
// the auth Zustand store only mirrors the current user/access-token so
// non-async consumers (Navbar, middleware-adjacent client checks) can read
// it synchronously.
import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { authService } from '../services';
import { useAuthStore } from '@/store/auth.store';

export function useRegister() {
  return useMutation({ mutationFn: authService.register });
}

export function useVerifyEmail() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: authService.verifyEmail,
    onSuccess: (res) => setSession(res.data.user, res.data.accessToken),
  });
}

export function useVerifyOtp() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: authService.verifyOtp,
    onSuccess: (res) => setSession(res.data.user, res.data.accessToken),
  });
}

export function useResendOtp() {
  return useMutation({ mutationFn: authService.resendOtp });
}

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: authService.login,
    onSuccess: (res) => setSession(res.data.user, res.data.accessToken),
  });
}

export function useLogout() {
  const clear = useAuthStore((s) => s.clear);
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      clear();
      queryClient.clear();
      router.push('/login');
    },
  });
}

export function useForgotPassword() {
  return useMutation({ mutationFn: authService.forgotPassword });
}

export function useResetPassword() {
  return useMutation({ mutationFn: authService.resetPassword });
}

export function useGoogleLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: authService.googleLogin,
    onSuccess: (res) => setSession(res.data.user, res.data.accessToken),
  });
}

export function useFacebookLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: authService.facebookLogin,
    onSuccess: (res) => setSession(res.data.user, res.data.accessToken),
  });
}

export function useMe() {
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => authService.me().then((res) => res.data),
    enabled: isHydrated && !!user,
    staleTime: 60 * 1000,
    retry: false,
  });
}

// Runs once on app mount: attempts a silent refresh using the httpOnly
// refresh-token cookie so a returning user with a valid session doesn't
// have to log in again after a full page reload.
export function useAuthBootstrap() {
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const setSession = useAuthStore((s) => s.setSession);
  const setHydrated = useAuthStore((s) => s.setHydrated);

  useEffect(() => {
    if (isHydrated) return;
    authService
      .refresh()
      .then((res) => setSession(res.data.user, res.data.accessToken))
      .catch(() => {})
      .finally(() => setHydrated(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
