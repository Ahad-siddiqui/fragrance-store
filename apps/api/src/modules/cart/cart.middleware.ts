// Resolves the cart owner for every request on this router: an authenticated
// user's id takes priority; otherwise the client-generated `X-Guest-Id`
// header identifies an anonymous cart. Exactly one must be present.
import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/appError';
import type { CartOwner } from './cart.types';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      cartOwner?: CartOwner;
    }
  }
}

export function attachCartOwner(req: Request, _res: Response, next: NextFunction) {
  if (req.user) {
    req.cartOwner = { userId: req.user.id };
    next();
    return;
  }

  const guestId = req.header('x-guest-id');
  if (!guestId) {
    next(new AppError('A guest cart id (X-Guest-Id header) or authentication is required', 400, 'GUEST_ID_REQUIRED'));
    return;
  }

  req.cartOwner = { guestId };
  next();
}
