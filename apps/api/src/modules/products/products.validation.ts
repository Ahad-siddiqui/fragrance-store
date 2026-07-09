// products validation — Zod schemas for the Products module, reused by validate.middleware.ts.
import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const createProductSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(200),
  description: z.string().trim().max(5000).optional().default(''),
  images: z.array(z.string().url()).max(10).optional().default([]),
  brand: objectId,
  category: objectId,
  subcategory: objectId.optional(),
  status: z.enum(['draft', 'active', 'archived']).default('draft'),
});

export const updateProductSchema = createProductSchema.partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
