// Product feature API service layer — wraps axios calls to /storefront/*
// endpoints for client-side (interactive) use. Server Components fetch the
// same endpoints directly via `lib/server-fetch.ts` instead, for SEO.
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type { ProductSummary, ProductDetail, ProductsQuery, CategoryNode, Brand, HomepageData } from '../types';

export const productsService = {
  list: (query: ProductsQuery) =>
    apiClient.get<ApiResponse<ProductSummary[]>>('/storefront/products', { params: query }).then((r) => r.data),

  getBySlug: (slug: string) =>
    apiClient.get<ApiResponse<ProductDetail>>(`/storefront/products/${slug}`).then((r) => r.data.data),

  categories: () => apiClient.get<ApiResponse<CategoryNode[]>>('/storefront/categories').then((r) => r.data.data),

  brands: () => apiClient.get<ApiResponse<Brand[]>>('/storefront/brands').then((r) => r.data.data),

  homepage: () => apiClient.get<ApiResponse<HomepageData>>('/storefront/homepage').then((r) => r.data.data),
};
