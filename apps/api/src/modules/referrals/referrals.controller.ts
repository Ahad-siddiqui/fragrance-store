// referrals controller — parses req/res, delegates to referrals.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/appError';
import { referralsService } from './referrals.service';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { RedeemReferralInput } from './referrals.validation';

export const referralsController = {
  getMyCode: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
    const referralCode = await referralsService.myCode(req.user.id);
    sendSuccess(res, referralCode, 'Referral code retrieved.');
  }),

  getMyHistory: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
    const { items, meta } = await referralsService.history(req.user.id, req.query as unknown as PaginationQuery);
    sendSuccess(res, items, 'Referral history retrieved.', 200, meta);
  }),

  redeem: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
    const { code } = req.body as RedeemReferralInput;
    const result = await referralsService.redeem(req.user.id, code);
    sendSuccess(res, result, 'Referral code redeemed successfully.', 201);
  }),

  adminList: asyncHandler(async (req: Request, res: Response) => {
    const { items, meta } = await referralsService.adminList(req.query as unknown as PaginationQuery);
    sendSuccess(res, items, 'Referrals retrieved.', 200, meta);
  }),

  adminGetById: asyncHandler(async (req: Request, res: Response) => {
    const item = await referralsService.adminGetById(req.params.id);
    sendSuccess(res, item, 'Referral retrieved.');
  }),
};
