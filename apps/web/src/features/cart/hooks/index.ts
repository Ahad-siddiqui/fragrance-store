'use client';

// Cart feature hooks (useCart, useAddToCart, useUpdateCartItem, ...) plus
// useCartMergeOnLogin, mounted once near the app root, which folds a guest
// cart into the user's cart the moment a session is established.
import { useEffect, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cartService } from '../services';
import { peekGuestId, clearGuestId } from '@/lib/guest-id';
import { useAuthStore } from '@/store/auth.store';

const CART_KEY = ['cart'];

export function useCart() {
  return useQuery({ queryKey: CART_KEY, queryFn: cartService.get });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ variantId, quantity }: { variantId: string; quantity?: number }) =>
      cartService.addItem(variantId, quantity),
    onSuccess: (cart) => queryClient.setQueryData(CART_KEY, cart),
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ variantId, quantity }: { variantId: string; quantity: number }) =>
      cartService.updateItem(variantId, quantity),
    onSuccess: (cart) => queryClient.setQueryData(CART_KEY, cart),
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variantId: string) => cartService.removeItem(variantId),
    onSuccess: (cart) => queryClient.setQueryData(CART_KEY, cart),
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cartService.clear,
    onSuccess: (cart) => queryClient.setQueryData(CART_KEY, cart),
  });
}

export function useCartMergeOnLogin() {
  const userId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();
  const mergedFor = useRef<string | null>(null);

  useEffect(() => {
    if (!userId || mergedFor.current === userId) return;
    const guestId = peekGuestId();
    if (!guestId) {
      mergedFor.current = userId;
      return;
    }
    mergedFor.current = userId;
    cartService
      .merge(guestId)
      .then((cart) => {
        clearGuestId();
        queryClient.setQueryData(CART_KEY, cart);
      })
      .catch(() => {
        // Non-fatal — the user's server-side cart (if any) still loads normally.
      });
  }, [userId, queryClient]);
}
