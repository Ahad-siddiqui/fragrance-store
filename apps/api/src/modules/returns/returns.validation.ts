// returns validation — Zod schemas for the Returns module.
import { z } from 'zod';

export const createReturnSchema = z.object({
  orderId: z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid order id'),
  reason: z.string().trim().min(10, 'Reason must be at least 10 characters').max(1000),
});

export const updateReturnStatusSchema = z.object({
  status: z.enum(['approved', 'rejected']),
});

export type CreateReturnInput = z.infer<typeof createReturnSchema>;
export type UpdateReturnStatusInput = z.infer<typeof updateReturnStatusSchema>;
