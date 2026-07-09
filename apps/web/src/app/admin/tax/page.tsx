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

interface TaxRule {
  _id: string;
  region: string;
  category?: string;
  percentage: number;
  status: 'active' | 'inactive';
}

interface Category {
  _id: string;
  name: string;
}

const taxRuleFormSchema = z.object({
  region: z.string().trim().min(1, 'Region is required').max(100),
  category: z.string(),
  percentage: z.coerce.number().min(0, 'Percentage must be at least 0').max(100, 'Percentage cannot exceed 100'),
  status: z.enum(['active', 'inactive']),
});
type TaxRuleFormValues = z.infer<typeof taxRuleFormSchema>;

const { useList, useCreate, useUpdate, useRemove } = createAdminResourceHooks<TaxRule>('tax-rules', '/tax');
const categoriesApi = createAdminResourceApi<Category>('/categories');

export default function AdminTaxPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [dialogState, setDialogState] = useState<{ mode: 'create' | 'edit'; rule?: TaxRule } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TaxRule | null>(null);

  const limit = 10;
  const list = useList({ page, limit, search: search || undefined });
  // Separate, unpaginated fetch to populate the category dropdown and the
  // table's category-name column.
  const categories = useQuery({
    queryKey: ['categories', 'all-for-select'],
    queryFn: () => categoriesApi.list({ limit: 200 }),
  });
  const createMutation = useCreate();
  const updateMutation = useUpdate();
  const removeMutation = useRemove();

  const taxRules = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };
  const nameById = new Map((categories.data?.data ?? []).map((cat) => [cat._id, cat.name]));

  const columns: DataTableColumn<TaxRule>[] = [
    { header: 'Region', cell: (row) => <span className="font-medium">{row.region}</span> },
    { header: 'Category', cell: (row) => (row.category ? nameById.get(row.category) ?? '—' : 'All categories') },
    { header: 'Percentage', cell: (row) => <span>{row.percentage}%</span> },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'edit', rule: row })}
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
        title="Tax rules"
        description="Tax percentage applied at checkout by region and, optionally, product category"
        action={
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'create' })}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
          >
            New tax rule
          </button>
        }
      />

      <div className="mb-4">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search tax rules…"
        />
      </div>

      <DataTable
        columns={columns}
        data={taxRules}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No tax rules yet. Create the first one to get started."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      {dialogState && (
        <FormDialog<TaxRuleFormValues>
          isOpen
          onClose={() => setDialogState(null)}
          title={dialogState.mode === 'create' ? 'New tax rule' : 'Edit tax rule'}
          schema={taxRuleFormSchema}
          defaultValues={{
            region: dialogState.rule?.region ?? '',
            category: dialogState.rule?.category ?? '',
            percentage: dialogState.rule?.percentage ?? 0,
            status: dialogState.rule?.status ?? 'active',
          }}
          submitLabel={dialogState.mode === 'create' ? 'Create' : 'Save changes'}
          onSubmit={async (values) => {
            const payload = { ...values, category: values.category || undefined };
            if (dialogState.mode === 'create') {
              await createMutation.mutateAsync(payload);
            } else if (dialogState.rule) {
              await updateMutation.mutateAsync({ id: dialogState.rule._id, data: payload });
            }
          }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <TextField label="Region" registration={register('region')} error={errors.region} />
              <SelectField
                label="Category"
                registration={register('category')}
                error={errors.category}
                placeholder="No category (all)"
                options={(categories.data?.data ?? []).map((cat) => ({ value: cat._id, label: cat.name }))}
              />
              <TextField
                label="Percentage"
                type="number"
                registration={register('percentage')}
                error={errors.percentage}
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
        title="Delete tax rule"
        description={`This will permanently remove the tax rule for "${deleteTarget?.region}".`}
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
