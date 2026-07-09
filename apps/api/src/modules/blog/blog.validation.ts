// blog validation — Zod schemas for the Blog module.
import { z } from 'zod';

export const createBlogPostSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  content: z.string().trim().default(''),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
});

export const updateBlogPostSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  content: z.string().trim().optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
});

export type CreateBlogPostInput = z.infer<typeof createBlogPostSchema>;
export type UpdateBlogPostInput = z.infer<typeof updateBlogPostSchema>;
