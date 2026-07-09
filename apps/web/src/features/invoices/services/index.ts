// Invoices feature API service layer — admin listing plus the order-scoped
// PDF download (binary response, not JSON, so it can't reuse admin-api.ts).
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type { ListQuery } from '@/lib/admin-api';
import type { Invoice } from '../types';

function extractFilename(disposition: unknown, fallback: string): string {
  if (typeof disposition !== 'string') return fallback;
  const match = disposition.match(/filename="?([^"]+)"?/);
  return match?.[1] ?? fallback;
}

export const invoicesService = {
  listAdmin: (query: ListQuery = {}) =>
    apiClient.get<ApiResponse<Invoice[]>>('/invoices', { params: query }).then((r) => r.data),

  async downloadForOrder(orderId: string): Promise<void> {
    const response = await apiClient.get<Blob>(`/invoices/order/${orderId}/download`, {
      responseType: 'blob',
    });

    const filename = extractFilename(response.headers['content-disposition'], `invoice-${orderId}.pdf`);
    const blobUrl = window.URL.createObjectURL(
      new Blob([response.data], { type: 'application/pdf' }),
    );

    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
  },
};
