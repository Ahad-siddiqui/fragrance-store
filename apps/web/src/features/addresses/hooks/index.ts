'use client';

// Addresses feature hooks.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addressesService } from '../services';
import type { CreateAddressInput, UpdateAddressInput } from '../types';

const ADDRESSES_KEY = ['addresses'];

export function useAddresses() {
  return useQuery({ queryKey: ADDRESSES_KEY, queryFn: addressesService.list });
}

export function useCreateAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateAddressInput) => addressesService.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ADDRESSES_KEY }),
  });
}

export function useUpdateAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAddressInput }) => addressesService.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ADDRESSES_KEY }),
  });
}

export function useRemoveAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => addressesService.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ADDRESSES_KEY }),
  });
}
