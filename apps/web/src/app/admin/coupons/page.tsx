'use client';

import { useState } from 'react';
import { z } from 'zod';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { SearchInput } from '@/components/shared/SearchInput';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { FormDialog } from '@/components/shared/FormDialog';
import { TextField, SelectField } from '@/components/shared/FormField';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { createAdminResourceHooks } from '@/lib/use-admin-resource';

interface Coupon {
  _id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  status: 'active' | 'expired' | 'disabled';
}

function toDateInputValue(iso?: string) {
  if (!iso) return '';
  return iso.slice(0, 10);
}

const couponFormSchema = z.object({
  code: z.string().trim().min(3, 'Code must be at least 3 characters').max(30),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.coerce.number().positive('Discount must be greater than 0'),
  usageLimit: z.coerce.number().int().min(0),
  expiresAt: z.string().min(1, 'Expiry date is required'),
  status: z.enum(['active', 'expired', 'disabled']),
});
type CouponFormValues = z.infer<typeof couponFormSchema>;

const { useList, useCreate, useUpdate, useRemove } = createAdminResourceHooks<Coupon>('coupons', '/coupons');

export default function AdminCouponsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [dialogState, setDialogState] = useState<{ mode: 'create' | 'edit'; coupon?: Coupon } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Coupon | null>(null);

  const limit = 10;
  const list = useList({ page, limit, search: search || undefined });
  const createMutation = useCreate();
  const updateMutation = useUpdate();
  const removeMutation = useRemove();

  const coupons = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<Coupon>[] = [
    { header: 'Code', cell: (row) => <span className="font-medium">{row.code}</span> },
    {
      header: 'Discount',
      cell: (row) => (row.discountType === 'percentage' ? `${row.discountValue}%` : `$${row.discountValue.toFixed(2)}`),
    },
    { header: 'Usage', cell: (row) => `${row.usedCount} / ${row.usageLimit || '∞'}` },
    { header: 'Expires', cell: (row) => new Date(row.expiresAt).toLocaleDateString() },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'edit', coupon: row })}
            className="text-sm font-medium underline underline-offset-4"
          >
            Edit
          </button>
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
        title="Coupons"
        description="Discount codes for checkout promotions"
        action={
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'create' })}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
          >
            New coupon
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
        data={coupons}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No coupons yet."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      {dialogState && (
        <FormDialog<CouponFormValues>
          isOpen
          onClose={() => setDialogState(null)}
          title={dialogState.mode === 'create' ? 'New coupon' : 'Edit coupon'}
          schema={couponFormSchema}
          defaultValues={{
            code: dialogState.coupon?.code ?? '',
            discountType: dialogState.coupon?.discountType ?? 'percentage',
            discountValue: dialogState.coupon?.discountValue ?? 10,
            usageLimit: dialogState.coupon?.usageLimit ?? 0,
            expiresAt: toDateInputValue(dialogState.coupon?.expiresAt) || toDateInputValue(new Date().toISOString()),
            status: dialogState.coupon?.status ?? 'active',
          }}
          submitLabel={dialogState.mode === 'create' ? 'Create' : 'Save changes'}
          onSubmit={async (values) => {
            const payload = { ...values, expiresAt: new Date(values.expiresAt).toISOString() };
            if (dialogState.mode === 'create') {
              await createMutation.mutateAsync(payload);
            } else if (dialogState.coupon) {
              await updateMutation.mutateAsync({ id: dialogState.coupon._id, data: payload });
            }
          }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <TextField label="Code" registration={register('code')} error={errors.code} />
              <SelectField
                label="Discount type"
                registration={register('discountType')}
                error={errors.discountType}
                options={[
                  { value: 'percentage', label: 'Percentage' },
                  { value: 'fixed', label: 'Fixed amount' },
                ]}
              />
              <TextField
                label="Discount value"
                type="number"
                registration={register('discountValue')}
                error={errors.discountValue}
              />
              <TextField
                label="Usage limit (0 = unlimited)"
                type="number"
                registration={register('usageLimit')}
                error={errors.usageLimit}
              />
              <TextField label="Expires on" type="date" registration={register('expiresAt')} error={errors.expiresAt} />
              <SelectField
                label="Status"
                registration={register('status')}
                error={errors.status}
                options={[
                  { value: 'active', label: 'Active' },
                  { value: 'disabled', label: 'Disabled' },
                  { value: 'expired', label: 'Expired' },
                ]}
              />
            </>
          )}
        </FormDialog>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete coupon"
        description={`This will permanently remove the code "${deleteTarget?.code}".`}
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
