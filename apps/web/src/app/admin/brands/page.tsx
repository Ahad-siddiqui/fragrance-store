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

interface Brand {
  _id: string;
  name: string;
  slug: string;
  status: 'active' | 'inactive';
}

const brandFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  status: z.enum(['active', 'inactive']),
});
type BrandFormValues = z.infer<typeof brandFormSchema>;

const { useList, useCreate, useUpdate, useRemove } = createAdminResourceHooks<Brand>('brands', '/brands');

export default function AdminBrandsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [dialogState, setDialogState] = useState<{ mode: 'create' | 'edit'; brand?: Brand } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null);

  const limit = 10;
  const list = useList({ page, limit, search: search || undefined });
  const createMutation = useCreate();
  const updateMutation = useUpdate();
  const removeMutation = useRemove();

  const brands = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<Brand>[] = [
    { header: 'Name', cell: (row) => <span className="font-medium">{row.name}</span> },
    { header: 'Slug', cell: (row) => <span className="text-muted-foreground">{row.slug}</span> },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'edit', brand: row })}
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
        title="Brands"
        description="Fragrance houses carried in the catalog"
        action={
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'create' })}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
          >
            New brand
          </button>
        }
      />

      <div className="mb-4">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search brands…"
        />
      </div>

      <DataTable
        columns={columns}
        data={brands}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No brands yet. Create the first one to get started."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      {dialogState && (
        <FormDialog<BrandFormValues>
          isOpen
          onClose={() => setDialogState(null)}
          title={dialogState.mode === 'create' ? 'New brand' : 'Edit brand'}
          schema={brandFormSchema}
          defaultValues={{ name: dialogState.brand?.name ?? '', status: dialogState.brand?.status ?? 'active' }}
          submitLabel={dialogState.mode === 'create' ? 'Create' : 'Save changes'}
          onSubmit={async (values) => {
            if (dialogState.mode === 'create') {
              await createMutation.mutateAsync(values);
            } else if (dialogState.brand) {
              await updateMutation.mutateAsync({ id: dialogState.brand._id, data: values });
            }
          }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <TextField label="Name" registration={register('name')} error={errors.name} />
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
        title="Delete brand"
        description={`This will permanently remove "${deleteTarget?.name}". Products referencing it will need reassignment.`}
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
