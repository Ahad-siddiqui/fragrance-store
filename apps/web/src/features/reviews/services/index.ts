// Reviews feature API service layer.
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type { CreateReviewInput, Review } from '../types';

export const reviewsService = {
  create: (input: CreateReviewInput) =>
    apiClient.post<ApiResponse<Review>>('/reviews', input).then((r) => r.data.data),
};
