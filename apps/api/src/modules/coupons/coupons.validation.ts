// coupons validation — Zod schemas for the Coupons module.
import { z } from 'zod';

export const createCouponSchema = z.object({
  code: z.string().trim().min(3, 'Code must be at least 3 characters').max(30),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.coerce.number().positive('Discount must be greater than 0'),
  usageLimit: z.coerce.number().int().min(0).default(0),
  expiresAt: z.coerce.date(),
});

export const updateCouponSchema = z.object({
  code: z.string().trim().min(3).max(30).optional(),
  discountType: z.enum(['percentage', 'fixed']).optional(),
  discountValue: z.coerce.number().positive().optional(),
  usageLimit: z.coerce.number().int().min(0).optional(),
  expiresAt: z.coerce.date().optional(),
  status: z.enum(['active', 'expired', 'disabled']).optional(),
});

export const validateCouponSchema = z.object({
  code: z.string().trim().min(1, 'Coupon code is required'),
  subtotal: z.coerce.number().min(0),
});

export type CreateCouponInput = z.infer<typeof createCouponSchema>;
export type UpdateCouponInput = z.infer<typeof updateCouponSchema>;
export type ValidateCouponInput = z.infer<typeof validateCouponSchema>;
