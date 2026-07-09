// tax validation — Zod schemas for the Tax module.
import { z } from 'zod';

export const createTaxRuleSchema = z.object({
  region: z.string().trim().min(1, 'Region is required').max(100),
  category: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid category id')
    .optional(),
  percentage: z.coerce.number().min(0, 'Percentage must be at least 0').max(100, 'Percentage cannot exceed 100'),
  status: z.enum(['active', 'inactive']).default('active'),
});

export const updateTaxRuleSchema = z.object({
  region: z.string().trim().min(1).max(100).optional(),
  category: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid category id')
    .optional(),
  percentage: z.coerce.number().min(0).max(100).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export const taxQuoteQuerySchema = z.object({
  region: z.string().trim().min(1, 'Region is required'),
  subtotal: z.coerce.number().min(0, 'Subtotal must be zero or greater'),
  category: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid category id')
    .optional(),
});

export type CreateTaxRuleInput = z.infer<typeof createTaxRuleSchema>;
export type UpdateTaxRuleInput = z.infer<typeof updateTaxRuleSchema>;
export type TaxQuoteQuery = z.infer<typeof taxQuoteQuerySchema>;
