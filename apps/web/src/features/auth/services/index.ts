// Auth feature API service layer — thin wrappers around axios calls to
// /auth/*. Hooks in features/auth/hooks consume these; components never
// call axios directly.
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type { AuthSession, AuthUser } from '../types';

export const authService = {
  register: (input: { name: string; email: string; password: string }) =>
    apiClient.post<ApiResponse<{ email: string }>>('/auth/register', input).then((r) => r.data),

  verifyEmail: (input: { email: string; token: string }) =>
    apiClient.post<ApiResponse<AuthSession>>('/auth/verify-email', input).then((r) => r.data),

  verifyOtp: (input: { email: string; otp: string }) =>
    apiClient.post<ApiResponse<AuthSession>>('/auth/verify-otp', input).then((r) => r.data),

  resendOtp: (input: { email: string }) =>
    apiClient.post<ApiResponse<null>>('/auth/resend-otp', input).then((r) => r.data),

  login: (input: { email: string; password: string; rememberMe?: boolean }) =>
    apiClient.post<ApiResponse<AuthSession>>('/auth/login', input).then((r) => r.data),

  logout: () => apiClient.post<ApiResponse<null>>('/auth/logout').then((r) => r.data),

  refresh: () => apiClient.post<ApiResponse<AuthSession>>('/auth/refresh').then((r) => r.data),

  forgotPassword: (input: { email: string }) =>
    apiClient.post<ApiResponse<null>>('/auth/forgot-password', input).then((r) => r.data),

  resetPassword: (input: { email: string; token: string; password: string }) =>
    apiClient.post<ApiResponse<null>>('/auth/reset-password', input).then((r) => r.data),

  googleLogin: (input: { idToken: string }) =>
    apiClient.post<ApiResponse<AuthSession>>('/auth/google', input).then((r) => r.data),

  facebookLogin: (input: { accessToken: string }) =>
    apiClient.post<ApiResponse<AuthSession>>('/auth/facebook', input).then((r) => r.data),

  me: () => apiClient.get<ApiResponse<AuthUser>>('/auth/me').then((r) => r.data),
};
