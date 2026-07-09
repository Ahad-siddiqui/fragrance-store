'use client';

// Variant management is nested under a specific product, so it uses its own
// dynamically-scoped API client (basePath includes productId) rather than
// the flat createAdminResourceHooks factory used by top-level resources.
import { use, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { FormDialog } from '@/components/shared/FormDialog';
import { TextField, SelectField } from '@/components/shared/FormField';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { createAdminResourceApi } from '@/lib/admin-api';
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';

interface Variant {
  _id: string;
  sku: string;
  size: string;
  price: number;
  compareAtPrice?: number;
  status: 'active' | 'inactive';
}

interface Product {
  _id: string;
  name: string;
}

const variantFormSchema = z.object({
  sku: z.string().trim().min(1, 'SKU is required').max(50),
  size: z.string().trim().min(1, 'e.g. "50ml EDP"').max(50),
  price: z.coerce.number().positive('Price must be greater than 0'),
  compareAtPrice: z.coerce.number().positive().optional(),
  status: z.enum(['active', 'inactive']),
});
type VariantFormValues = z.infer<typeof variantFormSchema>;

export default function AdminProductVariantsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: productId } = use(params);
  const queryClient = useQueryClient();
  const variantsApi = createAdminResourceApi<Variant>(`/products/${productId}/variants`);

  const [dialogState, setDialogState] = useState<{ mode: 'create' | 'edit'; variant?: Variant } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Variant | null>(null);

  const product = useQuery({
    queryKey: ['products', 'detail', productId],
    queryFn: () => apiClient.get<ApiResponse<Product>>(`/products/${productId}`).then((r) => r.data.data),
  });

  const variantsQuery = useQuery({
    queryKey: ['products', productId, 'variants'],
    queryFn: () => variantsApi.list(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['products', productId, 'variants'] });

  const createMutation = useMutation({ mutationFn: variantsApi.create, onSuccess: invalidate });
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Variant> }) => variantsApi.update(id, data),
    onSuccess: invalidate,
  });
  const removeMutation = useMutation({ mutationFn: variantsApi.remove, onSuccess: invalidate });

  const variants = variantsQuery.data?.data ?? [];

  const columns: DataTableColumn<Variant>[] = [
    { header: 'SKU', cell: (row) => <span className="font-medium">{row.sku}</span> },
    { header: 'Size', cell: (row) => row.size },
    {
      header: 'Price',
      cell: (row) => (
        <span>
          ${row.price.toFixed(2)}
          {row.compareAtPrice ? (
            <span className="ml-2 text-xs text-muted-foreground line-through">${row.compareAtPrice.toFixed(2)}</span>
          ) : null}
        </span>
      ),
    },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'edit', variant: row })}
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
        title={product.data ? `Variants — ${product.data.name}` : 'Variants'}
        description="SKU, price, and status per variant. Stock quantity is managed on the Inventory screen."
        action={
          <div className="flex gap-3">
            <Link
              href="/admin/inventory"
              className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Go to inventory
            </Link>
            <button
              type="button"
              onClick={() => setDialogState({ mode: 'create' })}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
            >
              New variant
            </button>
          </div>
        }
      />

      <Link href="/admin/products" className="mb-4 inline-block text-sm text-muted-foreground underline underline-offset-4">
        ← Back to products
      </Link>

      <DataTable
        columns={columns}
        data={variants}
        isLoading={variantsQuery.isLoading}
        isError={variantsQuery.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No variants yet. Add one to start tracking price and stock."
      />

      {dialogState && (
        <FormDialog<VariantFormValues>
          isOpen
          onClose={() => setDialogState(null)}
          title={dialogState.mode === 'create' ? 'New variant' : 'Edit variant'}
          schema={variantFormSchema}
          defaultValues={{
            sku: dialogState.variant?.sku ?? '',
            size: dialogState.variant?.size ?? '',
            price: dialogState.variant?.price ?? 0,
            compareAtPrice: dialogState.variant?.compareAtPrice,
            status: dialogState.variant?.status ?? 'active',
          }}
          submitLabel={dialogState.mode === 'create' ? 'Create' : 'Save changes'}
          onSubmit={async (values) => {
            if (dialogState.mode === 'create') {
              await createMutation.mutateAsync(values);
            } else if (dialogState.variant) {
              await updateMutation.mutateAsync({ id: dialogState.variant._id, data: values });
            }
          }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <TextField label="SKU" registration={register('sku')} error={errors.sku} />
              <TextField label="Size / concentration" registration={register('size')} error={errors.size} />
              <TextField label="Price" type="number" registration={register('price')} error={errors.price} />
              <TextField
                label="Compare-at price (optional)"
                type="number"
                registration={register('compareAtPrice')}
                error={errors.compareAtPrice}
              />
              <SelectField
                label="Status"
                registration={register('status')}
                error={errors.status}
                options={[
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' },
                ]}
              />
            </>
          )}
        </FormDialog>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete variant"
        description={`This will permanently remove SKU "${deleteTarget?.sku}" and its inventory record.`}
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
