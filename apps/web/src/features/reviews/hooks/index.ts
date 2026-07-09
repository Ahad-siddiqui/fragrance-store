'use client';

// Reviews feature hooks.
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewsService } from '../services';

export function useCreateReview(productSlug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reviewsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storefront', 'products', 'detail', productSlug] });
    },
  });
}
