// reviews controller — parses req/res, delegates to reviews.service.ts.
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/appError';
import { reviewsService } from './reviews.service';
import type { ReviewsListQuery, CreateReviewInput } from './reviews.validation';

export const createReview = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
  const review = await reviewsService.create(req.user.id, req.body as CreateReviewInput);
  sendSuccess(res, review, 'Review submitted and pending moderation.', 201);
});

export const listReviews = asyncHandler(async (req: Request, res: Response) => {
  const { items, meta } = await reviewsService.list(req.query as unknown as ReviewsListQuery);
  sendSuccess(res, items, 'Reviews retrieved.', 200, meta);
});

export const updateReviewStatus = asyncHandler(async (req: Request, res: Response) => {
  const review = await reviewsService.updateStatus(req.params.id, req.body.status);
  sendSuccess(res, review, 'Review status updated.');
});

export const removeReview = asyncHandler(async (req: Request, res: Response) => {
  await reviewsService.remove(req.params.id);
  sendSuccess(res, null, 'Review deleted.');
});
