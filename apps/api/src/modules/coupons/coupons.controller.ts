// coupons controller — generic CRUD controller wired to coupons.service.ts,
// plus the customer-facing "validate a code at checkout" endpoint.
import type { Request, Response } from 'express';
import { createCrudController } from '../../utils/crud.controller';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { couponsService } from './coupons.service';
import type { ICoupon } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { CreateCouponInput, UpdateCouponInput, ValidateCouponInput } from './coupons.validation';

export const couponsController = createCrudController<ICoupon, PaginationQuery, CreateCouponInput, UpdateCouponInput>(
  couponsService,
  'Coupon',
);

export const validateCoupon = asyncHandler(async (req: Request, res: Response) => {
  const { code, subtotal } = req.body as ValidateCouponInput;
  const result = await couponsService.validate(code, subtotal);
  sendSuccess(res, result, 'Coupon is valid.');
});
