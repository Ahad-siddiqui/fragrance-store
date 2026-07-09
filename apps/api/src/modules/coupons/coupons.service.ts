// coupons service — generic CRUD plus code normalization, uniqueness, and
// expiry-date sanity checks.
import { couponsRepository } from './coupons.repository';
import { createCrudService } from '../../utils/crud.service';
import { AppError } from '../../utils/appError';
import type { ICoupon } from '../../models';

// Computes the discount for a code at checkout time without consuming it —
// `usedCount` is only incremented once the order is actually placed
// (see checkout.service.ts), so an abandoned cart never burns a use.
async function validate(code: string, subtotal: number) {
  const coupon = await couponsRepository.findOne({ code: code.toUpperCase() });
  if (!coupon) throw new AppError('Invalid coupon code', 404, 'COUPON_NOT_FOUND');
  if (coupon.status !== 'active') throw new AppError('This coupon is no longer active', 400, 'COUPON_INACTIVE');
  if (coupon.expiresAt <= new Date()) throw new AppError('This coupon has expired', 400, 'COUPON_EXPIRED');
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError('This coupon has reached its usage limit', 400, 'COUPON_LIMIT_REACHED');
  }

  const discount =
    coupon.discountType === 'percentage' ? (subtotal * coupon.discountValue) / 100 : coupon.discountValue;

  return {
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    discount: Math.round(Math.min(discount, subtotal) * 100) / 100,
  };
}

export const couponsService = {
  validate,
  ...createCrudService<ICoupon>(couponsRepository, {
  resourceName: 'Coupon',
  beforeCreate: async (data) => {
    const code = String(data.code ?? '').toUpperCase();
    if (!code) throw new AppError('Coupon code is required', 422, 'VALIDATION_ERROR');
    if (data.expiresAt && new Date(data.expiresAt) <= new Date()) {
      throw new AppError('Expiry date must be in the future', 422, 'VALIDATION_ERROR');
    }
    const existing = await couponsRepository.findOne({ code });
    if (existing) throw new AppError('A coupon with this code already exists', 409, 'COUPON_EXISTS');
    return { ...data, code };
  },
  beforeUpdate: (_id, data) => {
    if (data.code) {
      return { ...data, code: String(data.code).toUpperCase() };
    }
    return data;
  },
  }),
};
