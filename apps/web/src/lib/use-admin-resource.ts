'use client';

// Generic TanStack Query hook factory built on admin-api.ts. Every admin
// page calls createAdminResourceHooks once per resource and gets
// useList/useGetById/useCreate/useUpdate/useRemove with cache invalidation
// already wired — no bespoke query/mutation boilerplate per section.
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { createAdminResourceApi, type ListQuery } from './admin-api';

export function createAdminResourceHooks<T, TCreate = Partial<T>, TUpdate = Partial<T>>(
  resourceKey: string,
  basePath: string,
) {
  const api = createAdminResourceApi<T, TCreate, TUpdate>(basePath);

  function useList(query: ListQuery = {}) {
    return useQuery({
      queryKey: [resourceKey, 'list', query],
      queryFn: () => api.list(query),
      placeholderData: keepPreviousData,
    });
  }

  function useGetById(id: string | undefined) {
    return useQuery({
      queryKey: [resourceKey, 'detail', id],
      queryFn: () => api.getById(id as string),
      enabled: !!id,
    });
  }

  function useCreate() {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: api.create,
      onSuccess: () => queryClient.invalidateQueries({ queryKey: [resourceKey, 'list'] }),
    });
  }

  function useUpdate() {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: ({ id, data }: { id: string; data: TUpdate }) => api.update(id, data),
      onSuccess: (_res, variables) => {
        queryClient.invalidateQueries({ queryKey: [resourceKey, 'list'] });
        queryClient.invalidateQueries({ queryKey: [resourceKey, 'detail', variables.id] });
      },
    });
  }

  function useRemove() {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: (id: string) => api.remove(id),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: [resourceKey, 'list'] }),
    });
  }

  return { useList, useGetById, useCreate, useUpdate, useRemove, api };
}
