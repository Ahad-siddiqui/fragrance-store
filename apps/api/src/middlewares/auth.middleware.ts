// Verifies the JWT access token and attaches req.user. Used on every
// protected route. The access token is sent as a Bearer header (not a
// cookie) so it never gets automatically replayed cross-site.
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { AppError } from '../utils/appError';
import { verifyToken, type AccessTokenPayload } from '../utils/tokens';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    next(new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED'));
    return;
  }

  const token = header.slice('Bearer '.length);

  try {
    const payload = verifyToken<AccessTokenPayload>(token, env.jwt.accessSecret);
    req.user = { id: payload.sub, email: payload.email, role: payload.role };
    next();
  } catch {
    next(new AppError('Invalid or expired token', 401, 'INVALID_TOKEN'));
  }
}

// Attaches req.user when a valid token is present but does not reject the
// request otherwise — useful for routes that behave differently for guests
// vs. authenticated users (e.g. cart merging) without requiring login.
export function optionalAuthenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next();
    return;
  }
  try {
    const payload = verifyToken<AccessTokenPayload>(header.slice('Bearer '.length), env.jwt.accessSecret);
    req.user = { id: payload.sub, email: payload.email, role: payload.role };
  } catch {
    // Ignore invalid tokens on optional routes.
  }
  next();
}
