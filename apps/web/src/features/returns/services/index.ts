// Returns feature API service layer — customer requests + admin decisions.
import { apiClient } from '@/lib/axios';
import type { ListQuery } from '@/lib/admin-api';
import type { ApiResponse } from '@/types';
import type { CreateReturnPayload, ReturnRequest } from '../types';

export const returnsService = {
  // Customer: submit a new return request against one of their own orders.
  create: (payload: CreateReturnPayload) =>
    apiClient.post<ApiResponse<ReturnRequest>>('/returns', payload).then((r) => r.data),

  // Customer: paginated list of the caller's own return requests.
  listMine: (page: number, limit = 10) =>
    apiClient.get<ApiResponse<ReturnRequest[]>>('/returns/mine', { params: { page, limit } }).then((r) => r.data),

  // Admin: paginated/searchable list of every return request.
  adminList: (query: ListQuery = {}) =>
    apiClient.get<ApiResponse<ReturnRequest[]>>('/returns', { params: query }).then((r) => r.data),

  // Admin: single return request detail (order/customer populated).
  getById: (id: string) => apiClient.get<ApiResponse<ReturnRequest>>(`/returns/${id}`).then((r) => r.data.data),

  // Admin: approve or reject a pending return request.
  decide: (id: string, status: 'approved' | 'rejected') =>
    apiClient.patch<ApiResponse<ReturnRequest>>(`/returns/${id}/decision`, { status }).then((r) => r.data),
};
