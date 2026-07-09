'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { SearchInput } from '@/components/shared/SearchInput';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { createAdminResourceHooks } from '@/lib/use-admin-resource';

interface Order {
  _id: string;
  orderNumber: string;
  user?: { name: string; email: string };
  total: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
}

const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const;

const { useList } = createAdminResourceHooks<Order>('orders', '/orders');

export default function AdminOrdersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const limit = 10;
  const list = useList({ page, limit, search: search || undefined, status: status || undefined });

  const orders = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<Order>[] = [
    {
      header: 'Order #',
      cell: (row) => (
        <Link href={`/admin/orders/${row._id}`} className="font-medium underline underline-offset-4">
          {row.orderNumber}
        </Link>
      ),
    },
    { header: 'Customer', cell: (row) => row.user?.name ?? 'Guest' },
    { header: 'Total', cell: (row) => `$${row.total.toFixed(2)}` },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    { header: 'Date', cell: (row) => new Date(row.createdAt).toLocaleDateString() },
  ];

  return (
    <div>
      <PageHeader title="Orders" description="Customer orders placed through checkout" />

      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search by order number…"
        />
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="rounded-md border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((value) => (
            <option key={value} value={value} className="capitalize">
              {value}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={orders}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No orders yet."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />
    </div>
  );
}
