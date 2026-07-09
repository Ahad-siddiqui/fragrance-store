// subcategories validation — Zod schemas for the Subcategories module.
import { z } from 'zod';

export const createSubcategorySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(150),
  category: z.string().regex(/^[0-9a-fA-F]{24}$/, 'A valid parent category is required'),
  status: z.enum(['active', 'inactive']).default('active'),
});

export const updateSubcategorySchema = z.object({
  name: z.string().trim().min(1).max(150).optional(),
  category: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid category id')
    .optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export type CreateSubcategoryInput = z.infer<typeof createSubcategorySchema>;
export type UpdateSubcategoryInput = z.infer<typeof updateSubcategorySchema>;
