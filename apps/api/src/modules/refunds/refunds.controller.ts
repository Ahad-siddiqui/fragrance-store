// refunds controller — parses req/res, delegates to refunds.service.ts.
// Read-only: refunds are only ever created by the returns approval flow
// (returns.service.ts -> refunds.service.ts#processForReturn), never
// directly through this controller, so only list/getById are exposed here.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { refundsService } from './refunds.service';
import type { PaginationQuery } from '../../utils/commonValidation';

export const refundsController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const { items, meta } = await refundsService.list(req.query as PaginationQuery);
    sendSuccess(res, items, 'Refunds retrieved.', 200, meta);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const item = await refundsService.getById(req.params.id);
    sendSuccess(res, item, 'Refund retrieved.');
  }),
};
