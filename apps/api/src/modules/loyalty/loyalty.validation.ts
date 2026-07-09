// loyalty validation — Zod schemas for the Loyalty module.
import { z } from 'zod';

// Manual balance correction by an admin. `points` may be negative (a
// deduction) or positive (a bonus) but never zero — a zero adjustment isn't
// a meaningful ledger entry.
export const adjustLoyaltySchema = z.object({
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user id'),
  points: z
    .number()
    .int('Points must be a whole number')
    .refine((value) => value !== 0, 'Points must be a nonzero number'),
  reason: z.string().trim().min(1, 'Reason is required').max(300),
});

export type AdjustLoyaltyInput = z.infer<typeof adjustLoyaltySchema>;
