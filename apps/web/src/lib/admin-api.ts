// Generic REST client factory for admin CRUD resources. Every admin section
// (brands, categories, coupons, cms, blog, banners, roles, ...) gets
// list/getById/create/update/remove for free instead of a bespoke axios
// wrapper per resource — this is the "reusable architecture" piece on the
// data-fetching side, mirrored by useAdminResource on the React Query side.
import { apiClient } from './axios';
import type { ApiResponse } from '@/types';

export interface ListQuery {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  [key: string]: string | number | boolean | undefined;
}

export function createAdminResourceApi<T, TCreate = Partial<T>, TUpdate = Partial<T>>(basePath: string) {
  return {
    list: (query: ListQuery = {}) =>
      apiClient.get<ApiResponse<T[]>>(basePath, { params: query }).then((r) => r.data),
    getById: (id: string) => apiClient.get<ApiResponse<T>>(`${basePath}/${id}`).then((r) => r.data),
    create: (data: TCreate) => apiClient.post<ApiResponse<T>>(basePath, data).then((r) => r.data),
    update: (id: string, data: TUpdate) =>
      apiClient.patch<ApiResponse<T>>(`${basePath}/${id}`, data).then((r) => r.data),
    remove: (id: string) => apiClient.delete<ApiResponse<null>>(`${basePath}/${id}`).then((r) => r.data),
  };
}
