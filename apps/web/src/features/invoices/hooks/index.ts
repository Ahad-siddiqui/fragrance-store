'use client';

// Invoices feature hooks — order-scoped PDF download trigger plus the admin
// invoice list. Download is a mutation (not a query) since it's a one-shot
// side effect (kick off a browser download) rather than cacheable data.
import { useMutation, useQuery, keepPreviousData } from '@tanstack/react-query';
import type { ListQuery } from '@/lib/admin-api';
import { invoicesService } from '../services';

export function useDownloadInvoice(orderId: string) {
  const mutation = useMutation({
    mutationFn: () => invoicesService.downloadForOrder(orderId),
  });

  return {
    download: () => mutation.mutate(),
    isDownloading: mutation.isPending,
    isError: mutation.isError,
  };
}

export function useAdminInvoices(query: ListQuery = {}) {
  return useQuery({
    queryKey: ['invoices', 'admin', 'list', query],
    queryFn: () => invoicesService.listAdmin(query),
    placeholderData: keepPreviousData,
  });
}
