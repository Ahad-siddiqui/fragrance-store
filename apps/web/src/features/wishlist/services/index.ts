// Wishlist feature API service layer. Authenticated only — there is no
// guest wishlist (see wishlist.routes.ts on the API).
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type { Wishlist } from '../types';

export const wishlistService = {
  get: () => apiClient.get<ApiResponse<Wishlist>>('/wishlist').then((r) => r.data.data),
  add: (productId: string) =>
    apiClient.post<ApiResponse<Wishlist>>('/wishlist/items', { productId }).then((r) => r.data.data),
  remove: (productId: string) =>
    apiClient.delete<ApiResponse<Wishlist>>(`/wishlist/items/${productId}`).then((r) => r.data.data),
};
