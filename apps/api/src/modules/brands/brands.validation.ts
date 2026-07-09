// brands validation — Zod schemas for the Brands module.
import { z } from 'zod';

export const createBrandSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  logoUrl: z.string().url().optional(),
  description: z.string().trim().max(2000).optional(),
});

export const updateBrandSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  logoUrl: z.string().url().optional(),
  description: z.string().trim().max(2000).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export type CreateBrandInput = z.infer<typeof createBrandSchema>;
export type UpdateBrandInput = z.infer<typeof updateBrandSchema>;
