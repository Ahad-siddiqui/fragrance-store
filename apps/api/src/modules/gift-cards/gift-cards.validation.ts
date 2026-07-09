// gift-cards validation — Zod schemas for the Gift Cards module.
import { z } from 'zod';

export const issueGiftCardSchema = z.object({
  initialBalance: z.coerce.number().positive('Amount must be greater than 0').max(5000, 'Amount cannot exceed 5000'),
  expiresAt: z.coerce.date().optional(),
});

export const checkBalanceSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(6, 'Code must be at least 6 characters')
    .max(24, 'Code must be at most 24 characters'),
});

export type IssueGiftCardInput = z.infer<typeof issueGiftCardSchema>;
export type CheckBalanceInput = z.infer<typeof checkBalanceSchema>;
