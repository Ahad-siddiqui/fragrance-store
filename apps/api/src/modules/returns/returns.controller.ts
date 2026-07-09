// returns controller — parses req/res, delegates to returns.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { returnsService } from './returns.service';
import { AppError } from '../../utils/appError';
import type { CreateReturnInput, UpdateReturnStatusInput } from './returns.validation';
import type { PaginationQuery } from '../../utils/commonValidation';

export const create = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  const item = await returnsService.request(req.user.id, req.body as CreateReturnInput);
  sendSuccess(res, item, 'Return request submitted.', 201);
});

export const mine = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  const { items, meta } = await returnsService.myReturns(req.user.id, req.query as PaginationQuery);
  sendSuccess(res, items, 'Your return requests retrieved.', 200, meta);
});

export const adminList = asyncHandler(async (req: Request, res: Response) => {
  const { items, meta } = await returnsService.adminList(req.query as PaginationQuery);
  sendSuccess(res, items, 'Return requests retrieved.', 200, meta);
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const item = await returnsService.getById(req.params.id);
  sendSuccess(res, item, 'Return request retrieved.');
});

export const decide = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  const { status } = req.body as UpdateReturnStatusInput;
  const item = await returnsService.decide(req.params.id, status, req.user.id);
  sendSuccess(res, item, `Return request ${status}.`);
});
