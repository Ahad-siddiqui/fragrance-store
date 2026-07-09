// users controller — parses req/res, delegates to users.service.ts, no business logic here.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/appError';
import { usersService } from './users.service';

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const { items, meta } = await usersService.list(req.query as never);
  sendSuccess(res, items, 'Users retrieved.', 200, meta);
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const user = await usersService.getById(req.params.id);
  sendSuccess(res, user, 'User retrieved.');
});

export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await usersService.create(req.body);
  sendSuccess(res, user, 'User created.', 201);
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await usersService.update(req.params.id, req.body);
  sendSuccess(res, user, 'User updated.');
});

export const updateUserRole = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  const user = await usersService.updateRole(req.params.id, req.body.role, req.user.id);
  sendSuccess(res, user, 'User role updated.');
});
