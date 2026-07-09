// catalog validation — Zod schemas for the public storefront browsing module.
// Deliberately separate from the admin products/categories/brands schemas
// since the public surface accepts different filters (price range, sort by
// popularity) and never accepts a status filter (always forced to "active").
import { z } from 'zod';

export const catalogProductsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
  search: z.string().trim().optional(),
  category: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
  brand: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sort: z.enum(['newest', 'price-asc', 'price-desc', 'name-asc']).default('newest'),
});

export type CatalogProductsQuery = z.infer<typeof catalogProductsQuerySchema>;

export const slugParamSchema = z.object({
  slug: z.string().trim().min(1),
});
