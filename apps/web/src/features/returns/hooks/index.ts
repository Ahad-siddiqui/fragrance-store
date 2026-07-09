'use client';

// Returns feature hooks — customer request/list + admin list/decide.
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import type { ListQuery } from '@/lib/admin-api';
import { returnsService } from '../services';
import type { CreateReturnPayload } from '../types';

export function useMyReturns(page: number, limit = 10) {
  return useQuery({
    queryKey: ['returns', 'mine', page, limit],
    queryFn: () => returnsService.listMine(page, limit),
    placeholderData: keepPreviousData,
  });
}

export function useRequestReturn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateReturnPayload) => returnsService.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['returns', 'mine'] }),
  });
}

export function useAdminReturns(query: ListQuery = {}) {
  return useQuery({
    queryKey: ['returns', 'admin', 'list', query],
    queryFn: () => returnsService.adminList(query),
    placeholderData: keepPreviousData,
  });
}

export function useAdminReturn(id: string | undefined) {
  return useQuery({
    queryKey: ['returns', 'admin', 'detail', id],
    queryFn: () => returnsService.getById(id as string),
    enabled: !!id,
  });
}

export function useDecideReturn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'approved' | 'rejected' }) => returnsService.decide(id, status),
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({ queryKey: ['returns', 'admin', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['returns', 'admin', 'detail', variables.id] });
    },
  });
}
