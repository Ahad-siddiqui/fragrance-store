// checkout controller — parses req/res, delegates to checkout.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/appError';
import { checkoutService } from './checkout.service';
import type { PlaceOrderInput } from './checkout.validation';

export const placeOrder = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  const result = await checkoutService.placeOrder(req.user.id, req.body as PlaceOrderInput);
  sendSuccess(res, result, 'Order placed successfully.', 201);
});
