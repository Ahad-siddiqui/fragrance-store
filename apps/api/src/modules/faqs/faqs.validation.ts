// faqs validation — Zod schemas for the FAQs module.
import { z } from 'zod';

export const createFaqSchema = z.object({
  question: z.string().trim().min(1, 'Question is required').max(300),
  answer: z.string().trim().min(1, 'Answer is required').max(3000),
  category: z.string().trim().max(100).optional(),
  status: z.enum(['active', 'inactive']).default('active'),
});

export const updateFaqSchema = z.object({
  question: z.string().trim().min(1).max(300).optional(),
  answer: z.string().trim().min(1).max(3000).optional(),
  category: z.string().trim().max(100).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export type CreateFaqInput = z.infer<typeof createFaqSchema>;
export type UpdateFaqInput = z.infer<typeof updateFaqSchema>;
