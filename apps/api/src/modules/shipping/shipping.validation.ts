// shipping validation — Zod schemas for the Shipping module (zones + methods).
import { z } from 'zod';

export const createZoneSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  regions: z
    .array(z.string().trim().min(1, 'Region cannot be empty'))
    .min(1, 'At least one region is required'),
  status: z.enum(['active', 'inactive']).default('active'),
});

export const updateZoneSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  regions: z.array(z.string().trim().min(1, 'Region cannot be empty')).min(1).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export const createMethodSchema = z.object({
  zone: z.string().regex(/^[0-9a-fA-F]{24}$/, 'A valid zone is required'),
  name: z.string().trim().min(1, 'Name is required').max(100),
  rate: z.coerce.number().min(0, 'Rate must be zero or greater'),
  status: z.enum(['active', 'inactive']).default('active'),
});

export const updateMethodSchema = z.object({
  zone: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid zone id').optional(),
  name: z.string().trim().min(1).max(100).optional(),
  rate: z.coerce.number().min(0, 'Rate must be zero or greater').optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export const shippingQuoteQuerySchema = z.object({
  region: z.string().trim().min(1, 'Region is required'),
  subtotal: z.coerce.number().min(0, 'Subtotal must be zero or greater'),
});

export const zoneIdParamSchema = z.object({
  zoneId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid zone id'),
});

export type CreateZoneInput = z.infer<typeof createZoneSchema>;
export type UpdateZoneInput = z.infer<typeof updateZoneSchema>;
export type CreateMethodInput = z.infer<typeof createMethodSchema>;
export type UpdateMethodInput = z.infer<typeof updateMethodSchema>;
export type ShippingQuoteQuery = z.infer<typeof shippingQuoteQuerySchema>;
