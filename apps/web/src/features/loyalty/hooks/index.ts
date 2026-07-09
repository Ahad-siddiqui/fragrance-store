'use client';

// Loyalty feature hooks — customer's own points balance/history.
import { useQuery } from '@tanstack/react-query';
import { loyaltyService } from '../services';

export function useMyLoyaltyBalance() {
  return useQuery({ queryKey: ['loyalty', 'me', 'balance'], queryFn: loyaltyService.myBalance });
}

export function useMyLoyaltyHistory(page: number) {
  return useQuery({
    queryKey: ['loyalty', 'me', 'history', page],
    queryFn: () => loyaltyService.myHistory(page),
  });
}
