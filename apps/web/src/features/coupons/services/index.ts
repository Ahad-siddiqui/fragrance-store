// Coupons feature API service layer.
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type { CouponValidation } from '../types';

export const couponsService = {
  validate: (code: string, subtotal: number) =>
    apiClient.post<ApiResponse<CouponValidation>>('/coupons/validate', { code, subtotal }).then((r) => r.data.data),
};
