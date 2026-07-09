'use client';

// Gift cards feature hooks — admin CRUD via the generic factory, plus a
// public balance-check mutation and manual mutations for the deactivate
// endpoint (which the generic factory doesn't cover).
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createAdminResourceHooks } from '@/lib/use-admin-resource';
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import { checkGiftCardBalance } from '../services';
import type { GiftCard, IssueGiftCardInput } from '../types';

const giftCardsAdminHooks = createAdminResourceHooks<GiftCard, IssueGiftCardInput>('gift-cards', '/gift-cards');

export const useGiftCardsList = giftCardsAdminHooks.useList;
export const useGiftCard = giftCardsAdminHooks.useGetById;
export const useRemoveGiftCard = giftCardsAdminHooks.useRemove;

export function useIssueGiftCard() {
  return giftCardsAdminHooks.useCreate();
}

export function useDeactivateGiftCard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiClient.patch<ApiResponse<GiftCard>>(`/gift-cards/${id}/deactivate`).then((response) => response.data),
    onSuccess: (_res, id) => {
      queryClient.invalidateQueries({ queryKey: ['gift-cards', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['gift-cards', 'detail', id] });
    },
  });
}

export function useCheckGiftCardBalance() {
  return useMutation({
    mutationFn: (code: string) => checkGiftCardBalance(code),
  });
}
