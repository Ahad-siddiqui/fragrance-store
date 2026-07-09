// variants validation — Zod schemas for the Product Variants module.
import { z } from 'zod';

export const createVariantSchema = z.object({
  sku: z.string().trim().min(1, 'SKU is required').max(50),
  size: z.string().trim().min(1, 'Size/concentration label is required').max(50),
  price: z.coerce.number().positive('Price must be greater than 0'),
  compareAtPrice: z.coerce.number().positive().optional(),
  status: z.enum(['active', 'inactive']).default('active'),
});

export const updateVariantSchema = createVariantSchema.partial();

export type CreateVariantInput = z.infer<typeof createVariantSchema>;
export type UpdateVariantInput = z.infer<typeof updateVariantSchema>;
