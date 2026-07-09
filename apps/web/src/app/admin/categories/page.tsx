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

interface Category {
  _id: string;
  name: string;
  slug: string;
  parent?: string | null;
  status: 'active' | 'inactive';
}

const categoryFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  parent: z.string(),
  status: z.enum(['active', 'inactive']),
});
type CategoryFormValues = z.infer<typeof categoryFormSchema>;

const { useList, useCreate, useUpdate, useRemove, api } = createAdminResourceHooks<Category>(
  'categories',
  '/categories',
);

export default function AdminCategoriesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [dialogState, setDialogState] = useState<{ mode: 'create' | 'edit'; category?: Category } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const limit = 10;
  const list = useList({ page, limit, search: search || undefined });
  // Separate, unpaginated fetch to populate the parent-category dropdown.
  const allCategories = useQuery({
    queryKey: ['categories', 'all-for-select'],
    queryFn: () => api.list({ limit: 200 }),
  });
  const createMutation = useCreate();
  const updateMutation = useUpdate();
  const removeMutation = useRemove();

  const categories = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };
  const nameById = new Map((allCategories.data?.data ?? []).map((cat) => [cat._id, cat.name]));

  const columns: DataTableColumn<Category>[] = [
    { header: 'Name', cell: (row) => <span className="font-medium">{row.name}</span> },
    { header: 'Slug', cell: (row) => <span className="text-muted-foreground">{row.slug}</span> },
    { header: 'Parent', cell: (row) => (row.parent ? nameById.get(row.parent) ?? '—' : '—') },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'edit', category: row })}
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
        title="Categories"
        description="Catalog taxonomy — top-level categories and subcategories"
        action={
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'create' })}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
          >
            New category
          </button>
        }
      />

      <div className="mb-4">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search categories…"
        />
      </div>

      <DataTable
        columns={columns}
        data={categories}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No categories yet. Create the first one to get started."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      {dialogState && (
        <FormDialog<CategoryFormValues>
          isOpen
          onClose={() => setDialogState(null)}
          title={dialogState.mode === 'create' ? 'New category' : 'Edit category'}
          schema={categoryFormSchema}
          defaultValues={{
            name: dialogState.category?.name ?? '',
            parent: dialogState.category?.parent ?? '',
            status: dialogState.category?.status ?? 'active',
          }}
          submitLabel={dialogState.mode === 'create' ? 'Create' : 'Save changes'}
          onSubmit={async (values) => {
            const payload = { ...values, parent: values.parent || null };
            if (dialogState.mode === 'create') {
              await createMutation.mutateAsync(payload);
            } else if (dialogState.category) {
              await updateMutation.mutateAsync({ id: dialogState.category._id, data: payload });
            }
          }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <TextField label="Name" registration={register('name')} error={errors.name} />
              <SelectField
                label="Parent category"
                registration={register('parent')}
                error={errors.parent}
                placeholder="None (top-level)"
                options={(allCategories.data?.data ?? [])
                  .filter((cat) => cat._id !== dialogState.category?._id)
                  .map((cat) => ({ value: cat._id, label: cat.name }))}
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
        title="Delete category"
        description={`This will permanently remove "${deleteTarget?.name}". Products and subcategories referencing it will need reassignment.`}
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
