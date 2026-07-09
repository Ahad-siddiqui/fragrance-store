// Role/permission enforcement. authorize(...roles) checks role membership;
// can(permission) checks fine-grained permissions from the Role collection.
// Both run after authenticate, which populates req.user.
import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/appError';
import { asyncHandler } from '../utils/asyncHandler';
import { Role } from '../models';

export function authorize(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new AppError('You do not have permission to perform this action', 403, 'FORBIDDEN'));
      return;
    }
    next();
  };
}

export function can(permission: string) {
  return asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
    }
    // super_admin bypasses granular permission checks by design.
    if (req.user.role === 'super_admin') {
      next();
      return;
    }
    const role = await Role.findOne({ name: req.user.role, status: 'active' }).lean();
    if (!role || !role.permissions.includes(permission)) {
      throw new AppError('You do not have permission to perform this action', 403, 'FORBIDDEN');
    }
    next();
  });
}

// Ensures a user can only act on their own resource unless they hold an
// elevated role — pass the param name that carries the owning user's id.
export function ownershipOrRoles(paramUserIdKey: string, ...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED'));
      return;
    }
    const targetId = req.params[paramUserIdKey];
    if (req.user.id === targetId || roles.includes(req.user.role)) {
      next();
      return;
    }
    next(new AppError('You do not have permission to perform this action', 403, 'FORBIDDEN'));
  };
}
