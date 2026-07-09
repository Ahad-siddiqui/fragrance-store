// gift-cards controller — parses req/res, delegates to gift-cards.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { giftCardsService } from './gift-cards.service';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { CheckBalanceInput, IssueGiftCardInput } from './gift-cards.validation';

export const adminList = asyncHandler(async (req: Request, res: Response) => {
  const { items, meta } = await giftCardsService.list(req.query as PaginationQuery);
  sendSuccess(res, items, 'Gift card list retrieved.', 200, meta);
});

export const adminGetById = asyncHandler(async (req: Request, res: Response) => {
  const item = await giftCardsService.getById(req.params.id);
  sendSuccess(res, item, 'Gift card retrieved.');
});

export const adminIssue = asyncHandler(async (req: Request, res: Response) => {
  const item = await giftCardsService.issue(req.body as IssueGiftCardInput);
  sendSuccess(res, item, 'Gift card created.', 201);
});

export const adminDeactivate = asyncHandler(async (req: Request, res: Response) => {
  const item = await giftCardsService.deactivate(req.params.id);
  sendSuccess(res, item, 'Gift card deactivated.');
});

export const adminRemove = asyncHandler(async (req: Request, res: Response) => {
  await giftCardsService.remove(req.params.id);
  sendSuccess(res, null, 'Gift card deleted.');
});

export const checkBalance = asyncHandler(async (req: Request, res: Response) => {
  const { code } = req.body as CheckBalanceInput;
  const result = await giftCardsService.checkBalance(code);
  sendSuccess(res, result, 'Gift card balance retrieved.');
});
