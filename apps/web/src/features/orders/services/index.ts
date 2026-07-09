// Orders feature API service layer — customer's own orders (/orders/mine).
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type { OrderListItem, OrderDetail } from '../types';

export const ordersService = {
  listMine: (page: number, limit = 10) =>
    apiClient.get<ApiResponse<OrderListItem[]>>('/orders/mine', { params: { page, limit } }).then((r) => r.data),

  getMineById: (id: string) =>
    apiClient.get<ApiResponse<OrderDetail>>(`/orders/mine/${id}`).then((r) => r.data.data),
};
