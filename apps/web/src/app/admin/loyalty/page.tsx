'use client';

// Admin Loyalty Program — manual balance-adjustment tool plus a read-only,
// paginated ledger of every transaction. History rows are immutable
// (adjustments create new rows rather than editing/deleting existing ones),
// so this page has no edit/delete affordances, unlike the standard
// Brands-style CRUD page it otherwise mirrors.
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { TextField } from '@/components/shared/FormField';
import { createAdminResourceHooks } from '@/lib/use-admin-resource';
import { apiClient } from '@/lib/axios';
import { getApiError } from '@/lib/api-error';
import { cn, formatDate } from '@/lib/utils';
import type { ApiResponse } from '@/types';

type LoyaltyTransactionType = 'earned' | 'redeemed' | 'expired';

interface LoyaltyUser {
  _id: string;
  name: string;
  email: string;
}

interface LoyaltyTransactionRow {
  _id: string;
  user: LoyaltyUser | string;
  order?: string;
  points: number;
  type: LoyaltyTransactionType;
  status: 'active' | 'reversed';
  createdAt: string;
}

const TYPE_STYLES: Record<LoyaltyTransactionType, string> = {
  earned: 'bg-green-100 text-green-800',
  redeemed: 'bg-blue-100 text-blue-800',
  expired: 'bg-red-100 text-red-800',
};

const adjustFormSchema = z.object({
  userId: z.string().trim().regex(/^[0-9a-fA-F]{24}$/, 'Enter a valid 24-character user ID'),
  points: z.coerce
    .number()
    .int('Points must be a whole number')
    .refine((value) => value !== 0, 'Points must be nonzero'),
  reason: z.string().trim().min(1, 'Reason is required').max(300),
});
type AdjustFormValues = z.infer<typeof adjustFormSchema>;

const { useList } = createAdminResourceHooks<LoyaltyTransactionRow>('loyalty', '/loyalty');

function useAdjustLoyalty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: AdjustFormValues) =>
      apiClient.post<ApiResponse<LoyaltyTransactionRow>>('/loyalty/adjust', data).then((r) => r.data.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['loyalty', 'list'] }),
  });
}

export default function AdminLoyaltyPage() {
  const [page, setPage] = useState(1);
  const limit = 10;
  const list = useList({ page, limit });
  const adjustMutation = useAdjustLoyalty();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<AdjustFormValues>({
    resolver: zodResolver(adjustFormSchema),
    defaultValues: { userId: '', points: 0, reason: '' },
  });

  const transactions = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const onSubmit = handleSubmit(async (values) => {
    try {
      await adjustMutation.mutateAsync(values);
      reset({ userId: '', points: 0, reason: '' });
    } catch (error) {
      setError('root', { message: getApiError(error).message });
    }
  });

  const columns: DataTableColumn<LoyaltyTransactionRow>[] = [
    {
      header: 'Customer',
      cell: (row) =>
        typeof row.user === 'string' ? (
          <span className="text-muted-foreground">{row.user}</span>
        ) : (
          <div>
            <p className="font-medium">{row.user.name}</p>
            <p className="text-xs text-muted-foreground">{row.user.email}</p>
          </div>
        ),
    },
    {
      header: 'Type',
      cell: (row) => (
        <span
          className={cn(
            'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
            TYPE_STYLES[row.type],
          )}
        >
          {row.type}
        </span>
      ),
    },
    {
      header: 'Points',
      cell: (row) => (
        <span className={cn('font-medium', row.points >= 0 ? 'text-green-700' : 'text-red-700')}>
          {row.points >= 0 ? `+${row.points}` : row.points}
        </span>
      ),
    },
    {
      header: 'Order #',
      cell: (row) => <span className="text-muted-foreground">{row.order ?? '—'}</span>,
    },
    {
      header: 'Date',
      cell: (row) => <span className="text-muted-foreground">{formatDate(row.createdAt)}</span>,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Loyalty Program"
        description="Review customer point activity and manually adjust a balance"
      />

      <div className="mb-8 rounded-lg border border-border bg-background p-5">
        <h2 className="mb-4 text-sm font-semibold">Manual adjustment</h2>
        <form onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-4 sm:items-end">
          <div className="sm:col-span-2">
            <TextField
              label="User ID"
              registration={register('userId')}
              error={errors.userId}
              placeholder="24-character user ID"
            />
            <p className="mt-1 text-xs text-muted-foreground">Copy the user&apos;s ID from the Users page.</p>
          </div>
          <TextField
            label="Points (+/-)"
            type="number"
            registration={register('points')}
            error={errors.points}
            placeholder="e.g. 50 or -50"
          />
          <TextField
            label="Reason"
            registration={register('reason')}
            error={errors.reason}
            placeholder="Why is this adjustment being made?"
          />
          <div className="sm:col-span-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground disabled:opacity-60"
            >
              {isSubmitting ? 'Applying…' : 'Apply adjustment'}
            </button>
            {errors.root?.message && <p className="mt-2 text-sm text-red-600">{errors.root.message}</p>}
          </div>
        </form>
      </div>

      <DataTable
        columns={columns}
        data={transactions}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No loyalty transactions yet."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />
    </div>
  );
}
