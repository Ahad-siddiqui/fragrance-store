'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { z } from 'zod';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { SearchInput } from '@/components/shared/SearchInput';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { FormDialog } from '@/components/shared/FormDialog';
import { TextField, TextareaField, SelectField } from '@/components/shared/FormField';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { createAdminResourceHooks } from '@/lib/use-admin-resource';
import { createAdminResourceApi } from '@/lib/admin-api';

interface RefOrId {
  _id: string;
  name: string;
}

interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  images: string[];
  brand: RefOrId | string;
  category: RefOrId | string;
  status: 'draft' | 'active' | 'archived';
}

function refId(value: RefOrId | string | undefined): string {
  if (!value) return '';
  return typeof value === 'string' ? value : value._id;
}

function refLabel(value: RefOrId | string | undefined): string {
  if (!value) return '—';
  return typeof value === 'string' ? value : value.name;
}

const productFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(200),
  description: z.string().trim().max(5000).optional().default(''),
  // One image URL per line in the textarea; split into an array on submit.
  imagesText: z.string().trim().optional().default(''),
  brand: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Select a brand'),
  category: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Select a category'),
  status: z.enum(['draft', 'active', 'archived']),
});
type ProductFormValues = z.infer<typeof productFormSchema>;

function imagesToText(images: string[] | undefined) {
  return (images ?? []).join('\n');
}

function textToImages(text: string) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

const { useList, useCreate, useUpdate, useRemove } = createAdminResourceHooks<Product>('products', '/products');
const brandsApi = createAdminResourceApi<RefOrId>('/brands');
const categoriesApi = createAdminResourceApi<RefOrId>('/categories');

export default function AdminProductsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [dialogState, setDialogState] = useState<{ mode: 'create' | 'edit'; product?: Product } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const limit = 10;
  const list = useList({ page, limit, search: search || undefined });
  const brands = useQuery({ queryKey: ['brands', 'all-for-select'], queryFn: () => brandsApi.list({ limit: 200 }) });
  const categories = useQuery({
    queryKey: ['categories', 'all-for-select'],
    queryFn: () => categoriesApi.list({ limit: 200 }),
  });
  const createMutation = useCreate();
  const updateMutation = useUpdate();
  const removeMutation = useRemove();

  const products = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<Product>[] = [
    { header: 'Name', cell: (row) => <span className="font-medium">{row.name}</span> },
    { header: 'Brand', cell: (row) => refLabel(row.brand) },
    { header: 'Category', cell: (row) => refLabel(row.category) },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/admin/products/${row._id}/variants`}
            className="text-sm font-medium underline underline-offset-4"
          >
            Variants
          </Link>
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'edit', product: row })}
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
        title="Products"
        description="Catalog products — variants, pricing, and stock are managed per product"
        action={
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'create' })}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
          >
            New product
          </button>
        }
      />

      <div className="mb-4">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search products…"
        />
      </div>

      <DataTable
        columns={columns}
        data={products}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No products yet. Create the first one to get started."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      {dialogState && (
        <FormDialog<ProductFormValues>
          isOpen
          onClose={() => setDialogState(null)}
          title={dialogState.mode === 'create' ? 'New product' : 'Edit product'}
          schema={productFormSchema}
          maxWidthClassName="max-w-xl"
          defaultValues={{
            name: dialogState.product?.name ?? '',
            description: dialogState.product?.description ?? '',
            imagesText: imagesToText(dialogState.product?.images),
            brand: refId(dialogState.product?.brand),
            category: refId(dialogState.product?.category),
            status: dialogState.product?.status ?? 'draft',
          }}
          submitLabel={dialogState.mode === 'create' ? 'Create' : 'Save changes'}
          onSubmit={async (values) => {
            const { imagesText, ...rest } = values;
            const payload = { ...rest, images: textToImages(imagesText) };
            if (dialogState.mode === 'create') {
              await createMutation.mutateAsync(payload);
            } else if (dialogState.product) {
              await updateMutation.mutateAsync({ id: dialogState.product._id, data: payload });
            }
          }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <TextField label="Name" registration={register('name')} error={errors.name} />
              <TextareaField label="Description" registration={register('description')} error={errors.description} />
              <TextareaField
                label="Image URLs (one per line)"
                rows={3}
                registration={register('imagesText')}
                error={errors.imagesText}
              />
              <SelectField
                label="Brand"
                registration={register('brand')}
                error={errors.brand}
                placeholder="Select a brand"
                options={(brands.data?.data ?? []).map((brand) => ({ value: brand._id, label: brand.name }))}
              />
              <SelectField
                label="Category"
                registration={register('category')}
                error={errors.category}
                placeholder="Select a category"
                options={(categories.data?.data ?? []).map((cat) => ({ value: cat._id, label: cat.name }))}
              />
              <SelectField
                label="Status"
                registration={register('status')}
                error={errors.status}
                options={[
                  { value: 'draft', label: 'Draft' },
                  { value: 'active', label: 'Active' },
                  { value: 'archived', label: 'Archived' },
                ]}
              />
            </>
          )}
        </FormDialog>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete product"
        description={`This will permanently remove "${deleteTarget?.name}" and its variants.`}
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
