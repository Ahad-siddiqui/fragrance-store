// reviews validation — Zod schemas for the Reviews module.
import { z } from 'zod';
import { paginationQuerySchema } from '../../utils/commonValidation';

export const reviewsListQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
});

export const updateReviewStatusSchema = z.object({
  status: z.enum(['approved', 'rejected']),
});

export const createReviewSchema = z.object({
  productId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product id'),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(2000).optional().default(''),
});

export type ReviewsListQuery = z.infer<typeof reviewsListQuerySchema>;
export type UpdateReviewStatusInput = z.infer<typeof updateReviewStatusSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
