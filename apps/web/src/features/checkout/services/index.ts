// Checkout feature API service layer.
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type { PlaceOrderInput, PlaceOrderResult } from '../types';

export const checkoutService = {
  placeOrder: (input: PlaceOrderInput) =>
    apiClient.post<ApiResponse<PlaceOrderResult>>('/checkout', input).then((r) => r.data.data),
};
