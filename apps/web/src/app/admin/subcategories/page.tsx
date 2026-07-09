'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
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
import { createAdminResourceApi } from '@/lib/admin-api';

interface Subcategory {
  _id: string;
  name: string;
  slug: string;
  category: string;
  status: 'active' | 'inactive';
}

interface Category {
  _id: string;
  name: string;
}

const subcategoryFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(150),
  category: z.string().min(1, 'Parent category is required'),
  status: z.enum(['active', 'inactive']),
});
type SubcategoryFormValues = z.infer<typeof subcategoryFormSchema>;

const { useList, useCreate, useUpdate, useRemove } = createAdminResourceHooks<Subcategory>(
  'subcategories',
  '/subcategories',
);
const categoriesApi = createAdminResourceApi<Category>('/categories');

export default function AdminSubcategoriesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [dialogState, setDialogState] = useState<{ mode: 'create' | 'edit'; subcategory?: Subcategory } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Subcategory | null>(null);

  const limit = 10;
  const list = useList({ page, limit, search: search || undefined });
  const categories = useQuery({
    queryKey: ['categories', 'all-for-select'],
    queryFn: () => categoriesApi.list({ limit: 200 }),
  });
  const createMutation = useCreate();
  const updateMutation = useUpdate();
  const removeMutation = useRemove();

  const subcategories = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };
  const nameById = new Map((categories.data?.data ?? []).map((cat) => [cat._id, cat.name]));

  const columns: DataTableColumn<Subcategory>[] = [
    { header: 'Name', cell: (row) => <span className="font-medium">{row.name}</span> },
    { header: 'Slug', cell: (row) => <span className="text-muted-foreground">{row.slug}</span> },
    { header: 'Category', cell: (row) => nameById.get(row.category) ?? '—' },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'edit', subcategory: row })}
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
        title="Subcategories"
        description="Finer-grained groupings nested under a parent category"
        action={
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'create' })}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
          >
            New subcategory
          </button>
        }
      />

      <div className="mb-4">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search subcategories…"
        />
      </div>

      <DataTable
        columns={columns}
        data={subcategories}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No subcategories yet. Create the first one to get started."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      {dialogState && (
        <FormDialog<SubcategoryFormValues>
          isOpen
          onClose={() => setDialogState(null)}
          title={dialogState.mode === 'create' ? 'New subcategory' : 'Edit subcategory'}
          schema={subcategoryFormSchema}
          defaultValues={{
            name: dialogState.subcategory?.name ?? '',
            category: dialogState.subcategory?.category ?? '',
            status: dialogState.subcategory?.status ?? 'active',
          }}
          submitLabel={dialogState.mode === 'create' ? 'Create' : 'Save changes'}
          onSubmit={async (values) => {
            if (dialogState.mode === 'create') {
              await createMutation.mutateAsync(values);
            } else if (dialogState.subcategory) {
              await updateMutation.mutateAsync({ id: dialogState.subcategory._id, data: values });
            }
          }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <TextField label="Name" registration={register('name')} error={errors.name} />
              <SelectField
                label="Parent category"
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
        title="Delete subcategory"
        description={`This will permanently remove "${deleteTarget?.name}".`}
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
