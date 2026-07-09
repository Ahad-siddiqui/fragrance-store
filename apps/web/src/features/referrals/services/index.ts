// Referrals feature API service layer — the customer's own code/history
// (/referrals/me/...) plus redemption (/referrals/redeem).
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type { ReferralCode, ReferralHistoryItem, RedeemReferralResult } from '../types';

export const referralsService = {
  getMyCode: () => apiClient.get<ApiResponse<ReferralCode>>('/referrals/me/code').then((r) => r.data.data),

  getMyHistory: (page: number, limit = 10) =>
    apiClient
      .get<ApiResponse<ReferralHistoryItem[]>>('/referrals/me/history', { params: { page, limit } })
      .then((r) => r.data),

  redeem: (code: string) =>
    apiClient.post<ApiResponse<RedeemReferralResult>>('/referrals/redeem', { code }).then((r) => r.data.data),
};
