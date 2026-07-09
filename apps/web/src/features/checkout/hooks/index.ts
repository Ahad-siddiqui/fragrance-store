'use client';

// Checkout feature hooks (useCheckoutSteps, usePlaceOrder).
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { checkoutService } from '../services';

export function usePlaceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: checkoutService.placeOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}
