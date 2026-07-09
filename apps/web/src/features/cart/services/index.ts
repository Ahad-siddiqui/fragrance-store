// Cart feature API service layer. Works identically for guests (via the
// X-Guest-Id header) and authenticated users (via the Bearer token already
// attached by lib/axios.ts) — the backend resolves the owner either way.
import { apiClient } from '@/lib/axios';
import { useAuthStore } from '@/store/auth.store';
import { getGuestId } from '@/lib/guest-id';
import type { ApiResponse } from '@/types';
import type { Cart } from '../types';

function guestHeaders() {
  return useAuthStore.getState().accessToken ? undefined : { 'X-Guest-Id': getGuestId() };
}

export const cartService = {
  get: () => apiClient.get<ApiResponse<Cart>>('/cart', { headers: guestHeaders() }).then((r) => r.data.data),

  addItem: (variantId: string, quantity = 1) =>
    apiClient
      .post<ApiResponse<Cart>>('/cart/items', { variantId, quantity }, { headers: guestHeaders() })
      .then((r) => r.data.data),

  updateItem: (variantId: string, quantity: number) =>
    apiClient
      .patch<ApiResponse<Cart>>(`/cart/items/${variantId}`, { quantity }, { headers: guestHeaders() })
      .then((r) => r.data.data),

  removeItem: (variantId: string) =>
    apiClient.delete<ApiResponse<Cart>>(`/cart/items/${variantId}`, { headers: guestHeaders() }).then((r) => r.data.data),

  clear: () => apiClient.delete<ApiResponse<Cart>>('/cart', { headers: guestHeaders() }).then((r) => r.data.data),

  merge: (guestId: string) => apiClient.post<ApiResponse<Cart>>('/cart/merge', { guestId }).then((r) => r.data.data),
};
