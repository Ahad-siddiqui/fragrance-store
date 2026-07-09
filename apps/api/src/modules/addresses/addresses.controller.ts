// addresses controller — parses req/res, delegates to addresses.service.ts.
// Every handler reads req.user.id (set by `authenticate`) as the owner scope.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/appError';
import { addressesService } from './addresses.service';

function requireUserId(req: Request): string {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  return req.user.id;
}

export const listAddresses = asyncHandler(async (req: Request, res: Response) => {
  const addresses = await addressesService.list(requireUserId(req));
  sendSuccess(res, addresses, 'Addresses retrieved.');
});

export const getAddress = asyncHandler(async (req: Request, res: Response) => {
  const address = await addressesService.getById(req.params.id, requireUserId(req));
  sendSuccess(res, address, 'Address retrieved.');
});

export const createAddress = asyncHandler(async (req: Request, res: Response) => {
  const address = await addressesService.create(requireUserId(req), req.body);
  sendSuccess(res, address, 'Address created.', 201);
});

export const updateAddress = asyncHandler(async (req: Request, res: Response) => {
  const address = await addressesService.update(req.params.id, requireUserId(req), req.body);
  sendSuccess(res, address, 'Address updated.');
});

export const removeAddress = asyncHandler(async (req: Request, res: Response) => {
  await addressesService.remove(req.params.id, requireUserId(req));
  sendSuccess(res, null, 'Address deleted.');
});
