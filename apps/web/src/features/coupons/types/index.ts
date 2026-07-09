// Coupons feature types.
export interface CouponValidation {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  discount: number;
}
