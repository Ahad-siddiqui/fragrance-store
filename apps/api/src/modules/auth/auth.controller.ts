// auth controller — parses req/res, sets the refresh-token cookie, delegates
// all business logic to auth.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/appError';
import { authService } from './auth.service';
import { setRefreshTokenCookie, clearRefreshTokenCookie, REFRESH_TOKEN_COOKIE } from '../../utils/cookies';

interface SessionResult {
  user: unknown;
  accessToken: string;
  refreshToken: string;
  refreshTokenMaxAgeMs: number;
}

function requestMeta(req: Request) {
  return { userAgent: req.headers['user-agent'], ip: req.ip };
}

function respondWithSession(res: Response, result: SessionResult, message: string, status = 200) {
  setRefreshTokenCookie(res, result.refreshToken, result.refreshTokenMaxAgeMs);
  sendSuccess(res, { user: result.user, accessToken: result.accessToken }, message, status);
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.register(req.body);
  sendSuccess(res, result, 'Registration successful. Check your email to verify your account.', 201);
});

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.verifyEmailByToken(req.body, requestMeta(req));
  respondWithSession(res, result, 'Email verified successfully.');
});

export const verifyOtp = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.verifyOtp(req.body, requestMeta(req));
  respondWithSession(res, result, 'Email verified successfully.');
});

export const resendOtp = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.resendOtp(req.body);
  sendSuccess(res, null, result.message);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.login(req.body, requestMeta(req));
  respondWithSession(res, result, 'Logged in successfully.');
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const rawRefreshToken = req.signedCookies?.[REFRESH_TOKEN_COOKIE] ?? req.cookies?.[REFRESH_TOKEN_COOKIE];
  const result = await authService.refresh(rawRefreshToken, requestMeta(req));
  respondWithSession(res, result, 'Session refreshed.');
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const rawRefreshToken = req.signedCookies?.[REFRESH_TOKEN_COOKIE] ?? req.cookies?.[REFRESH_TOKEN_COOKIE];
  await authService.logout(rawRefreshToken);
  clearRefreshTokenCookie(res);
  sendSuccess(res, null, 'Logged out successfully.');
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.forgotPassword(req.body);
  sendSuccess(res, null, result.message);
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.resetPassword(req.body);
  sendSuccess(res, null, result.message);
});

export const googleLogin = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.googleLogin(req.body, requestMeta(req));
  respondWithSession(res, result, 'Logged in with Google.');
});

export const facebookLogin = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.facebookLogin(req.body, requestMeta(req));
  respondWithSession(res, result, 'Logged in with Facebook.');
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  const user = await authService.getMe(req.user.id);
  sendSuccess(res, user, 'Current user retrieved.');
});
