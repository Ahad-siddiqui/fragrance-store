// Refresh-token cookie helpers. The cookie is httpOnly (never readable by
// client-side JS) but is still readable server-side by Next.js middleware
// for route-protection UX — real authorization is always enforced by the API.
import type { Response } from 'express';
import { env } from '../config/env';

export const REFRESH_TOKEN_COOKIE = 'refreshToken';

// SameSite=None is required in production because the frontend (Vercel) and
// API (Railway/VPS) live on different domains — a cross-site cookie needs
// None+Secure or browsers will silently drop it. In local dev both apps run
// on `localhost` (different ports only), which browsers treat as same-site,
// so Lax works and doesn't require HTTPS.
export function setRefreshTokenCookie(res: Response, token: string, maxAgeMs: number) {
  res.cookie(REFRESH_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/api/v1/auth',
    maxAge: maxAgeMs,
  });
}

export function clearRefreshTokenCookie(res: Response) {
  res.clearCookie(REFRESH_TOKEN_COOKIE, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/api/v1/auth',
  });
}
