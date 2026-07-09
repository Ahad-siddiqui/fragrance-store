'use client';

import { useState } from 'react';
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

interface Faq {
  _id: string;
  question: string;
  answer: string;
  category?: string;
  status: 'active' | 'inactive';
}

const faqFormSchema = z.object({
  question: z.string().trim().min(1, 'Question is required').max(300),
  answer: z.string().trim().min(1, 'Answer is required').max(3000),
  category: z.string().trim().max(100),
  status: z.enum(['active', 'inactive']),
});
type FaqFormValues = z.infer<typeof faqFormSchema>;

const { useList, useCreate, useUpdate, useRemove } = createAdminResourceHooks<Faq>('faqs', '/faqs');

export default function AdminFaqsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [dialogState, setDialogState] = useState<{ mode: 'create' | 'edit'; faq?: Faq } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Faq | null>(null);

  const limit = 10;
  const list = useList({ page, limit, search: search || undefined });
  const createMutation = useCreate();
  const updateMutation = useUpdate();
  const removeMutation = useRemove();

  const faqs = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<Faq>[] = [
    { header: 'Question', cell: (row) => <span className="font-medium">{row.question}</span> },
    { header: 'Category', cell: (row) => <span className="text-muted-foreground">{row.category || 'General'}</span> },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'edit', faq: row })}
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
        title="FAQs"
        description="Questions and answers shown on the public /faqs page"
        action={
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'create' })}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
          >
            New FAQ
          </button>
        }
      />

      <div className="mb-4">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search FAQs…"
        />
      </div>

      <DataTable
        columns={columns}
        data={faqs}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No FAQs yet. Create the first one to get started."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      {dialogState && (
        <FormDialog<FaqFormValues>
          isOpen
          onClose={() => setDialogState(null)}
          title={dialogState.mode === 'create' ? 'New FAQ' : 'Edit FAQ'}
          schema={faqFormSchema}
          defaultValues={{
            question: dialogState.faq?.question ?? '',
            answer: dialogState.faq?.answer ?? '',
            category: dialogState.faq?.category ?? '',
            status: dialogState.faq?.status ?? 'active',
          }}
          submitLabel={dialogState.mode === 'create' ? 'Create' : 'Save changes'}
          onSubmit={async (values) => {
            const payload = { ...values, category: values.category || undefined };
            if (dialogState.mode === 'create') {
              await createMutation.mutateAsync(payload);
            } else if (dialogState.faq) {
              await updateMutation.mutateAsync({ id: dialogState.faq._id, data: payload });
            }
          }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <TextField label="Question" registration={register('question')} error={errors.question} />
              <TextareaField label="Answer" registration={register('answer')} error={errors.answer} rows={5} />
              <TextField
                label="Category"
                registration={register('category')}
                error={errors.category}
                placeholder="e.g. Shipping, Returns, Orders"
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
        title="Delete FAQ"
        description={`This will permanently remove "${deleteTarget?.question}".`}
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
