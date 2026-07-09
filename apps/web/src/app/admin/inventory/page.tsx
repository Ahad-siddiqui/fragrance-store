'use client';

import { useState } from 'react';
import { z } from 'zod';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { FormDialog } from '@/components/shared/FormDialog';
import { TextField } from '@/components/shared/FormField';
import { createAdminResourceHooks } from '@/lib/use-admin-resource';

interface InventoryVariant {
  _id: string;
  sku: string;
  product?: { name: string; slug: string };
}

interface InventoryRow {
  _id: string;
  variant: InventoryVariant;
  quantity: number;
  status: 'active' | 'inactive';
}

const adjustSchema = z.object({
  quantity: z.coerce.number().int().min(0, 'Quantity cannot be negative'),
});
type AdjustValues = z.infer<typeof adjustSchema>;

const { useList, useUpdate } = createAdminResourceHooks<InventoryRow, never, AdjustValues>(
  'inventory',
  '/inventory',
);

const LOW_STOCK_THRESHOLD = 10;

export default function AdminInventoryPage() {
  const [page, setPage] = useState(1);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [adjustTarget, setAdjustTarget] = useState<InventoryRow | null>(null);

  const limit = 10;
  const list = useList({
    page,
    limit,
    lowStock: lowStockOnly || undefined,
    threshold: LOW_STOCK_THRESHOLD,
  });
  const updateMutation = useUpdate();

  const rows = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<InventoryRow>[] = [
    { header: 'Product', cell: (row) => row.variant?.product?.name ?? '—' },
    { header: 'SKU', cell: (row) => row.variant?.sku ?? '—' },
    {
      header: 'Quantity',
      cell: (row) => (
        <span className={row.quantity <= LOW_STOCK_THRESHOLD ? 'font-semibold text-red-600' : ''}>
          {row.quantity}
        </span>
      ),
    },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <button
          type="button"
          onClick={() => setAdjustTarget(row)}
          className="text-sm font-medium underline underline-offset-4"
        >
          Adjust stock
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Inventory" description="Stock levels per product variant" />

      <div className="mb-4 flex items-center gap-2">
        <input
          id="low-stock-only"
          type="checkbox"
          checked={lowStockOnly}
          onChange={(event) => {
            setLowStockOnly(event.target.checked);
            setPage(1);
          }}
          className="h-4 w-4 rounded border-border accent-accent"
        />
        <label htmlFor="low-stock-only" className="text-sm font-medium">
          Show low stock only (≤ {LOW_STOCK_THRESHOLD} units)
        </label>
      </div>

      <DataTable
        columns={columns}
        data={rows}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No inventory records yet — add product variants to start tracking stock."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      {adjustTarget && (
        <FormDialog<AdjustValues>
          isOpen
          onClose={() => setAdjustTarget(null)}
          title={`Adjust stock — ${adjustTarget.variant?.sku ?? ''}`}
          schema={adjustSchema}
          defaultValues={{ quantity: adjustTarget.quantity }}
          submitLabel="Save"
          onSubmit={async (values) => {
            await updateMutation.mutateAsync({ id: adjustTarget._id, data: values });
          }}
        >
          {({ register, formState: { errors } }) => (
            <TextField label="Quantity" type="number" registration={register('quantity')} error={errors.quantity} />
          )}
        </FormDialog>
      )}
    </div>
  );
}
