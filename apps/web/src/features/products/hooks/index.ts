'use client';

// Barrel export for product feature hooks. These back client-side
// interactions only (e.g. a "load more" button); the primary listing/detail
// pages fetch server-side for SEO (see lib/server-fetch.ts).
import { useQuery } from '@tanstack/react-query';
import { productsService } from '../services';
import type { ProductsQuery } from '../types';

export function useProducts(query: ProductsQuery) {
  return useQuery({
    queryKey: ['storefront', 'products', query],
    queryFn: () => productsService.list(query),
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ['storefront', 'products', 'detail', slug],
    queryFn: () => productsService.getBySlug(slug),
    enabled: !!slug,
  });
}

export function useCategories() {
  return useQuery({ queryKey: ['storefront', 'categories'], queryFn: productsService.categories });
}

export function useBrands() {
  return useQuery({ queryKey: ['storefront', 'brands'], queryFn: productsService.brands });
}
