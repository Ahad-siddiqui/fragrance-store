'use client';

// Referrals feature hooks — the customer's own code/history and the
// redeem-a-code mutation.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { referralsService } from '../services';

export function useMyReferralCode() {
  return useQuery({
    queryKey: ['referrals', 'me', 'code'],
    queryFn: () => referralsService.getMyCode(),
  });
}

export function useMyReferralHistory(page: number) {
  return useQuery({
    queryKey: ['referrals', 'me', 'history', page],
    queryFn: () => referralsService.getMyHistory(page),
  });
}

export function useRedeemReferral() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => referralsService.redeem(code),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['referrals', 'me', 'history'] });
    },
  });
}
