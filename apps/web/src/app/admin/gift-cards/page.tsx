'use client';

import { useState } from 'react';
import { z } from 'zod';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { SearchInput } from '@/components/shared/SearchInput';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { FormDialog } from '@/components/shared/FormDialog';
import { TextField } from '@/components/shared/FormField';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { formatCurrency, formatDate } from '@/lib/utils';
import { toast } from '@/lib/toast';
import { getApiError } from '@/lib/api-error';
import { useGiftCardsList, useIssueGiftCard, useDeactivateGiftCard, useRemoveGiftCard } from '@/features/gift-cards/hooks';
import type { GiftCard } from '@/features/gift-cards/types';

const issueFormSchema = z.object({
  initialBalance: z.coerce.number().positive('Amount must be greater than 0').max(5000, 'Amount cannot exceed 5000'),
  expiresAt: z.string().optional(),
});
type IssueFormValues = z.infer<typeof issueFormSchema>;

export default function AdminGiftCardsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [isIssueDialogOpen, setIsIssueDialogOpen] = useState(false);
  const [deactivateTarget, setDeactivateTarget] = useState<GiftCard | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GiftCard | null>(null);

  const limit = 10;
  const list = useGiftCardsList({ page, limit, search: search || undefined });
  const issueMutation = useIssueGiftCard();
  const deactivateMutation = useDeactivateGiftCard();
  const removeMutation = useRemoveGiftCard();

  const giftCards = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<GiftCard>[] = [
    { header: 'Code', cell: (row) => <span className="font-mono text-xs tracking-wide">{row.code}</span> },
    { header: 'Initial Balance', cell: (row) => formatCurrency(row.initialBalance) },
    { header: 'Current Balance', cell: (row) => formatCurrency(row.currentBalance) },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    { header: 'Expires', cell: (row) => (row.expiresAt ? formatDate(row.expiresAt) : 'No expiry') },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-3">
          {row.status === 'active' && (
            <button
              type="button"
              onClick={() => setDeactivateTarget(row)}
              className="text-sm font-medium underline underline-offset-4"
            >
              Deactivate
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
      <PageHeader
        title="Gift Cards"
        description="Issue gift cards and track their balances"
        action={
          <button
            type="button"
            onClick={() => setIsIssueDialogOpen(true)}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
          >
            New Gift Card
          </button>
        }
      />

      <div className="mb-4">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search by code…"
        />
      </div>

      <DataTable
        columns={columns}
        data={giftCards}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No gift cards yet. Issue the first one to get started."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      {isIssueDialogOpen && (
        <FormDialog<IssueFormValues>
          isOpen
          onClose={() => setIsIssueDialogOpen(false)}
          title="New Gift Card"
          schema={issueFormSchema}
          defaultValues={{ initialBalance: 0, expiresAt: '' }}
          submitLabel="Create"
          onSubmit={async (values) => {
            const result = await issueMutation.mutateAsync({
              initialBalance: values.initialBalance,
              ...(values.expiresAt ? { expiresAt: new Date(values.expiresAt).toISOString() } : {}),
            });
            toast.success(`Gift card created: ${result.data.code}`);
          }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <TextField
                label="Amount"
                type="number"
                registration={register('initialBalance')}
                error={errors.initialBalance}
              />
              <TextField
                label="Expiry date (optional)"
                type="date"
                registration={register('expiresAt')}
                error={errors.expiresAt}
              />
            </>
          )}
        </FormDialog>
      )}

      <ConfirmDialog
        isOpen={!!deactivateTarget}
        title="Deactivate gift card"
        description={`This will immediately stop "${deactivateTarget?.code}" from being redeemed. This cannot be undone.`}
        confirmLabel="Deactivate"
        isLoading={deactivateMutation.isPending}
        onCancel={() => setDeactivateTarget(null)}
        onConfirm={async () => {
          if (!deactivateTarget) return;
          try {
            await deactivateMutation.mutateAsync(deactivateTarget._id);
            setDeactivateTarget(null);
          } catch (error) {
            toast.error(getApiError(error).message);
          }
        }}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete gift card"
        description={`This will permanently remove "${deleteTarget?.code}" from the system.`}
        isLoading={removeMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await removeMutation.mutateAsync(deleteTarget._id);
            setDeleteTarget(null);
          } catch (error) {
            toast.error(getApiError(error).message);
          }
        }}
      />
    </div>
  );
}
