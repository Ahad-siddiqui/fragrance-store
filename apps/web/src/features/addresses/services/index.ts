// Addresses feature API service layer — always the authenticated user's own
// addresses (see addresses.routes.ts on the API).
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type { Address, CreateAddressInput, UpdateAddressInput } from '../types';

export const addressesService = {
  list: () => apiClient.get<ApiResponse<Address[]>>('/addresses').then((r) => r.data.data),
  create: (input: CreateAddressInput) =>
    apiClient.post<ApiResponse<Address>>('/addresses', input).then((r) => r.data.data),
  update: (id: string, input: UpdateAddressInput) =>
    apiClient.patch<ApiResponse<Address>>(`/addresses/${id}`, input).then((r) => r.data.data),
  remove: (id: string) => apiClient.delete<ApiResponse<null>>(`/addresses/${id}`).then((r) => r.data),
};
