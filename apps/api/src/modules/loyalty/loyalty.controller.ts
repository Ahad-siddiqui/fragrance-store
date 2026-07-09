// loyalty controller — parses req/res, delegates to loyalty.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/appError';
import * as loyaltyService from './loyalty.service';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { AdjustLoyaltyInput } from './loyalty.validation';

export const getMyBalance = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  const balance = await loyaltyService.myBalance(req.user.id);
  sendSuccess(res, balance, 'Loyalty balance retrieved.');
});

export const getMyHistory = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  const { items, meta } = await loyaltyService.myHistory(req.user.id, req.query as unknown as PaginationQuery);
  sendSuccess(res, items, 'Loyalty history retrieved.', 200, meta);
});

export const adminList = asyncHandler(async (req: Request, res: Response) => {
  const { items, meta } = await loyaltyService.adminList(req.query as unknown as PaginationQuery);
  sendSuccess(res, items, 'Loyalty transactions retrieved.', 200, meta);
});

export const adjust = asyncHandler(async (req: Request, res: Response) => {
  const transaction = await loyaltyService.adjust(req.body as AdjustLoyaltyInput, req.user?.id);
  sendSuccess(res, transaction, 'Loyalty balance adjusted.', 201);
});
