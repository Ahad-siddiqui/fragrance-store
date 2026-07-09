'use client';

// Wishlist feature hooks.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { wishlistService } from '../services';
import { useAuthStore } from '@/store/auth.store';

const WISHLIST_KEY = ['wishlist'];

export function useWishlist() {
  const isAuthenticated = !!useAuthStore((state) => state.user);
  return useQuery({ queryKey: WISHLIST_KEY, queryFn: wishlistService.get, enabled: isAuthenticated });
}

export function useToggleWishlist() {
  const queryClient = useQueryClient();
  const add = useMutation({
    mutationFn: wishlistService.add,
    onSuccess: (data) => queryClient.setQueryData(WISHLIST_KEY, data),
  });
  const remove = useMutation({
    mutationFn: wishlistService.remove,
    onSuccess: (data) => queryClient.setQueryData(WISHLIST_KEY, data),
  });
  return { add, remove };
}
