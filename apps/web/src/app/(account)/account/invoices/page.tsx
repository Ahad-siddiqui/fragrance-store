'use client';

// Customer invoices — there's no direct "list my invoices" endpoint since
// invoices are per-order and generated lazily on first download. This page
// reuses the existing /orders/mine feed (see @/features/orders), filtered to
// orders that are eligible for an invoice, and offers a download button per
// row that lazily generates + streams the PDF for that order.
import { useState } from 'react';
import { Download, FileText, Loader2 } from 'lucide-react';
import { useMyOrders } from '@/features/orders/hooks';
import { useDownloadInvoice } from '@/features/invoices/hooks';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { OrderListItem } from '@/features/orders/types';

const INVOICE_ELIGIBLE_STATUSES = new Set(['confirmed', 'shipped', 'delivered']);

function InvoiceRow({ order }: { order: OrderListItem }) {
  const { download, isDownloading } = useDownloadInvoice(order._id);

  return (
    <tr className="border-b border-border last:border-0">
      <td className="px-4 py-3 font-medium">{order.orderNumber}</td>
      <td className="px-4 py-3 text-muted-foreground">{formatDate(order.createdAt)}</td>
      <td className="px-4 py-3">{formatCurrency(order.total)}</td>
      <td className="px-4 py-3">
        <StatusBadge status={order.status} />
      </td>
      <td className="px-4 py-3 text-right">
        <button
          type="button"
          onClick={() => download()}
          disabled={isDownloading}
          className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted disabled:opacity-60"
        >
          {isDownloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
          {isDownloading ? 'Preparing…' : 'Download Invoice'}
        </button>
      </td>
    </tr>
  );
}

export default function AccountInvoicesPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useMyOrders(page);
  const orders = (data?.data ?? []).filter((order) => INVOICE_ELIGIBLE_STATUSES.has(order.status));
  const meta = data?.meta;

  return (
    <div>
      <h1 className="mb-6 font-serif text-2xl">Invoices</h1>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-muted-foreground" />
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
          <FileText size={32} />
          <p>No invoices are available yet. They appear here once an order is confirmed.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50">
                <tr>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Invoice</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <InvoiceRow key={order._id} order={order} />
                ))}
              </tbody>
            </table>
          </div>

          {meta && meta.total > meta.limit && (
            <div className="mt-6 flex items-center justify-center gap-3 text-sm">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-md border border-border px-3 py-1.5 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-muted-foreground">
                Page {page} of {Math.ceil(meta.total / meta.limit)}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= Math.ceil(meta.total / meta.limit)}
                className="rounded-md border border-border px-3 py-1.5 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
