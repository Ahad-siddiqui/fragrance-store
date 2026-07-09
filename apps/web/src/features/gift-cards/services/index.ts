// Gift cards feature API service layer.
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type { GiftCardBalance } from '../types';

// Public: checks a gift card's balance by code. No authentication required —
// the endpoint is rate-limited server-side (see gift-cards.routes.ts).
export function checkGiftCardBalance(code: string) {
  return apiClient
    .post<ApiResponse<GiftCardBalance>>('/gift-cards/check-balance', { code })
    .then((response) => response.data.data);
}

export const giftCardsService = {
  checkBalance: checkGiftCardBalance,
};
