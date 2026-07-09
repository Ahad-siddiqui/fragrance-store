// cms validation — Zod schemas for the CMS module.
import { z } from 'zod';

export const createCmsPageSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  content: z.string().trim().default(''),
  status: z.enum(['draft', 'published']).default('draft'),
});

export const updateCmsPageSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  content: z.string().trim().optional(),
  status: z.enum(['draft', 'published']).optional(),
});

export type CreateCmsPageInput = z.infer<typeof createCmsPageSchema>;
export type UpdateCmsPageInput = z.infer<typeof updateCmsPageSchema>;
