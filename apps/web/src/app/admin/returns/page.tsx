'use client';

// Admin returns management — review customer return requests and
// approve/reject them. Approving triggers the refund flow server-side
// (returns.service.ts#decide -> refunds.service.ts#processForReturn).
import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { SearchInput } from '@/components/shared/SearchInput';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { toast } from '@/lib/toast';
import { getApiError } from '@/lib/api-error';
import { formatDate } from '@/lib/utils';
import { useAdminReturns, useDecideReturn } from '@/features/returns/hooks';
import type { ReturnOrderRef, ReturnRequest, ReturnUserRef } from '@/features/returns/types';

function orderLabel(order: ReturnOrderRef | string): string {
  return typeof order === 'object' ? order.orderNumber : order;
}

function isPopulatedUser(user: ReturnUserRef | string | undefined): user is ReturnUserRef {
  return typeof user === 'object' && user !== null;
}

function truncate(text: string, max = 80): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

interface DecisionTarget {
  item: ReturnRequest;
  decision: 'approved' | 'rejected';
}

export default function AdminReturnsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [decisionTarget, setDecisionTarget] = useState<DecisionTarget | null>(null);

  const limit = 10;
  const list = useAdminReturns({ page, limit, search: search || undefined });
  const decideMutation = useDecideReturn();

  const returns = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<ReturnRequest>[] = [
    { header: 'Order', cell: (row) => <span className="font-medium">{orderLabel(row.order)}</span> },
    {
      header: 'Customer',
      cell: (row) =>
        isPopulatedUser(row.user) ? (
          <div>
            <p className="font-medium">{row.user.name}</p>
            <p className="text-xs text-muted-foreground">{row.user.email}</p>
          </div>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      header: 'Reason',
      cell: (row) => (
        <span className="text-muted-foreground" title={row.reason}>
          {truncate(row.reason)}
        </span>
      ),
    },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    { header: 'Date', cell: (row) => <span className="text-muted-foreground">{formatDate(row.createdAt)}</span> },
    {
      header: 'Actions',
      cell: (row) =>
        row.status === 'requested' ? (
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setDecisionTarget({ item: row, decision: 'approved' })}
              className="text-sm font-medium text-green-700 underline underline-offset-4"
            >
              Approve
            </button>
            <button
              type="button"
              onClick={() => setDecisionTarget({ item: row, decision: 'rejected' })}
              className="text-sm font-medium text-red-600 underline underline-offset-4"
            >
              Reject
            </button>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">No action needed</span>
        ),
    },
  ];

  const isApproving = decisionTarget?.decision === 'approved';

  return (
    <div>
      <PageHeader title="Returns" description="Review customer return requests and issue refunds" />

      <div className="mb-4">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search by reason…"
        />
      </div>

      <DataTable
        columns={columns}
        data={returns}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No return requests yet."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={!!decisionTarget}
        title={isApproving ? 'Approve return request' : 'Reject return request'}
        description={
          isApproving
            ? `This will approve the return for order "${decisionTarget ? orderLabel(decisionTarget.item.order) : ''}" and automatically attempt to process a refund through the original payment method.`
            : `This will reject the return request for order "${decisionTarget ? orderLabel(decisionTarget.item.order) : ''}". The customer will not be refunded.`
        }
        confirmLabel={isApproving ? 'Approve' : 'Reject'}
        isLoading={decideMutation.isPending}
        onCancel={() => setDecisionTarget(null)}
        onConfirm={async () => {
          if (!decisionTarget) return;
          try {
            await decideMutation.mutateAsync({ id: decisionTarget.item._id, status: decisionTarget.decision });
            toast.success(`Return request ${decisionTarget.decision}.`);
            setDecisionTarget(null);
          } catch (error) {
            toast.error(getApiError(error).message);
          }
        }}
      />
    </div>
  );
}
