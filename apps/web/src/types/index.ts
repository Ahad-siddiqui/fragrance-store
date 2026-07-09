// Cross-feature shared TypeScript types (ApiResponse envelope, PaginationMeta).
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: { page: number; limit: number; total: number };
}
