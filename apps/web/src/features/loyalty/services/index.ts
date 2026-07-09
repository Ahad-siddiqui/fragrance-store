// Loyalty feature API service layer — customer's own balance/history
// (/loyalty/me/balance, /loyalty/me/history).
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type { LoyaltyBalance, LoyaltyTransaction } from '../types';

export const loyaltyService = {
  myBalance: () => apiClient.get<ApiResponse<LoyaltyBalance>>('/loyalty/me/balance').then((r) => r.data.data),

  myHistory: (page: number, limit = 10) =>
    apiClient
      .get<ApiResponse<LoyaltyTransaction[]>>('/loyalty/me/history', { params: { page, limit } })
      .then((r) => r.data),
};
