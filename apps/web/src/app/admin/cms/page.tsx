'use client';

// CMS: banners, sliders, pages, blog, FAQs management entry point.
// This screen manages static pages (About, Terms, Privacy). Banners/Sliders
// have their own dedicated backend module (not yet exposed as a separate
// nav item); Blog has its own admin page at /admin/blog.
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

interface CmsPage {
  _id: string;
  title: string;
  slug: string;
  content: string;
  status: 'draft' | 'published';
}

const pageFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  content: z.string().trim(),
  status: z.enum(['draft', 'published']),
});
type PageFormValues = z.infer<typeof pageFormSchema>;

const { useList, useCreate, useUpdate, useRemove } = createAdminResourceHooks<CmsPage>('cms', '/cms');

export default function AdminCmsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [dialogState, setDialogState] = useState<{ mode: 'create' | 'edit'; page?: CmsPage } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsPage | null>(null);

  const limit = 10;
  const list = useList({ page, limit, search: search || undefined });
  const createMutation = useCreate();
  const updateMutation = useUpdate();
  const removeMutation = useRemove();

  const pages = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<CmsPage>[] = [
    { header: 'Title', cell: (row) => <span className="font-medium">{row.title}</span> },
    { header: 'Slug', cell: (row) => <span className="text-muted-foreground">/{row.slug}</span> },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'edit', page: row })}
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
        title="CMS pages"
        description="Static storefront pages such as About, Terms, and Privacy Policy"
        action={
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'create' })}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
          >
            New page
          </button>
        }
      />

      <div className="mb-4">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search pages…"
        />
      </div>

      <DataTable
        columns={columns}
        data={pages}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No pages yet."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      {dialogState && (
        <FormDialog<PageFormValues>
          isOpen
          onClose={() => setDialogState(null)}
          title={dialogState.mode === 'create' ? 'New page' : 'Edit page'}
          schema={pageFormSchema}
          maxWidthClassName="max-w-2xl"
          defaultValues={{
            title: dialogState.page?.title ?? '',
            content: dialogState.page?.content ?? '',
            status: dialogState.page?.status ?? 'draft',
          }}
          submitLabel={dialogState.mode === 'create' ? 'Create' : 'Save changes'}
          onSubmit={async (values) => {
            if (dialogState.mode === 'create') {
              await createMutation.mutateAsync(values);
            } else if (dialogState.page) {
              await updateMutation.mutateAsync({ id: dialogState.page._id, data: values });
            }
          }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <TextField label="Title" registration={register('title')} error={errors.title} />
              <TextareaField label="Content" rows={8} registration={register('content')} error={errors.content} />
              <SelectField
                label="Status"
                registration={register('status')}
                error={errors.status}
                options={[
                  { value: 'draft', label: 'Draft' },
                  { value: 'published', label: 'Published' },
                ]}
              />
            </>
          )}
        </FormDialog>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete page"
        description={`This will permanently remove "${deleteTarget?.title}".`}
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
