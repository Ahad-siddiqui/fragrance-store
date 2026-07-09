'use client';

// Admin invoices list — read-only (invoices are never manually created;
// they're generated lazily the first time an order's invoice is downloaded).
// Mirrors the brands admin page structure minus the create/edit dialog.
import { useState } from 'react';
import Link from 'next/link';
import { Download, Loader2 } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { SearchInput } from '@/components/shared/SearchInput';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { useAdminInvoices, useDownloadInvoice } from '@/features/invoices/hooks';
import { formatDate } from '@/lib/utils';
import type { Invoice } from '@/features/invoices/types';

function DownloadInvoiceButton({ orderId }: { orderId: string }) {
  const { download, isDownloading } = useDownloadInvoice(orderId);

  return (
    <button
      type="button"
      onClick={() => download()}
      disabled={isDownloading}
      className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4 disabled:opacity-60"
    >
      {isDownloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
      {isDownloading ? 'Preparing…' : 'Download'}
    </button>
  );
}

export default function AdminInvoicesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const limit = 10;

  const list = useAdminInvoices({ page, limit, search: search || undefined });
  const invoices = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<Invoice>[] = [
    { header: 'Invoice #', cell: (row) => <span className="font-medium">{row.invoiceNumber}</span> },
    {
      header: 'Order',
      cell: (row) => (
        <Link href={`/admin/orders/${row.order}`} className="text-accent underline underline-offset-4">
          View order
        </Link>
      ),
    },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Date',
      cell: (row) => <span className="text-muted-foreground">{formatDate(row.createdAt)}</span>,
    },
    {
      header: 'Actions',
      cell: (row) => <DownloadInvoiceButton orderId={row.order} />,
    },
  ];

  return (
    <div>
      <PageHeader title="Invoices" description="Invoices generated for confirmed customer orders" />

      <div className="mb-4">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search invoice number…"
        />
      </div>

      <DataTable
        columns={columns}
        data={invoices}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No invoices have been generated yet."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />
    </div>
  );
}
