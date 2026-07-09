'use client';

// Moderation queue only — reviews are authored by customers post-purchase,
// so this screen never creates reviews, only approves/rejects/removes them.
import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { createAdminResourceHooks } from '@/lib/use-admin-resource';

interface Review {
  _id: string;
  product?: { name: string };
  user?: { name: string };
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  status: 'pending' | 'approved' | 'rejected';
}

const REVIEW_STATUSES = ['pending', 'approved', 'rejected'] as const;

const { useList, useUpdate, useRemove } = createAdminResourceHooks<Review, never, { status: 'approved' | 'rejected' }>(
  'reviews',
  '/reviews',
);

export default function AdminReviewsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>('pending');
  const [deleteTarget, setDeleteTarget] = useState<Review | null>(null);

  const limit = 10;
  const list = useList({ page, limit, status: status || undefined });
  const updateMutation = useUpdate();
  const removeMutation = useRemove();

  const reviews = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<Review>[] = [
    { header: 'Product', cell: (row) => row.product?.name ?? '—' },
    { header: 'Customer', cell: (row) => row.user?.name ?? '—' },
    { header: 'Rating', cell: (row) => `${row.rating} / 5` },
    { header: 'Comment', cell: (row) => <span className="line-clamp-2 max-w-xs">{row.comment}</span> },
    { header: 'Verified', cell: (row) => (row.isVerifiedPurchase ? 'Yes' : 'No') },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex flex-wrap gap-3">
          {row.status !== 'approved' && (
            <button
              type="button"
              onClick={() => updateMutation.mutate({ id: row._id, data: { status: 'approved' } })}
              className="text-sm font-medium text-green-700 underline underline-offset-4"
            >
              Approve
            </button>
          )}
          {row.status !== 'rejected' && (
            <button
              type="button"
              onClick={() => updateMutation.mutate({ id: row._id, data: { status: 'rejected' } })}
              className="text-sm font-medium text-amber-700 underline underline-offset-4"
            >
              Reject
            </button>
          )}
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="text-sm font-medium text-red-600 underline underline-offset-4"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Reviews" description="Moderate customer product reviews" />

      <div className="mb-4">
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="rounded-md border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          {REVIEW_STATUSES.map((value) => (
            <option key={value} value={value} className="capitalize">
              {value}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={reviews}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No reviews to moderate."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete review"
        description="This will permanently remove this review from the product page."
        isLoading={removeMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await removeMutation.mutateAsync(deleteTarget._id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
