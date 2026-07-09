'use client';

// Coupons feature hooks.
import { useMutation } from '@tanstack/react-query';
import { couponsService } from '../services';

export function useValidateCoupon() {
  return useMutation({
    mutationFn: ({ code, subtotal }: { code: string; subtotal: number }) => couponsService.validate(code, subtotal),
  });
}
