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

interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  content: string;
  author?: { name: string };
  status: 'draft' | 'published' | 'archived';
}

const postFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  content: z.string().trim(),
  status: z.enum(['draft', 'published', 'archived']),
});
type PostFormValues = z.infer<typeof postFormSchema>;

const { useList, useCreate, useUpdate, useRemove } = createAdminResourceHooks<BlogPost>('blog', '/blog');

export default function AdminBlogPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [dialogState, setDialogState] = useState<{ mode: 'create' | 'edit'; post?: BlogPost } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);

  const limit = 10;
  const list = useList({ page, limit, search: search || undefined });
  const createMutation = useCreate();
  const updateMutation = useUpdate();
  const removeMutation = useRemove();

  const posts = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<BlogPost>[] = [
    { header: 'Title', cell: (row) => <span className="font-medium">{row.title}</span> },
    { header: 'Author', cell: (row) => row.author?.name ?? '—' },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'edit', post: row })}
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
        title="Blog"
        description="Editorial content published to the storefront blog"
        action={
          <button
            type="button"
            onClick={() => setDialogState({ mode: 'create' })}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
          >
            New post
          </button>
        }
      />

      <div className="mb-4">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search posts…"
        />
      </div>

      <DataTable
        columns={columns}
        data={posts}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No posts yet."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      {dialogState && (
        <FormDialog<PostFormValues>
          isOpen
          onClose={() => setDialogState(null)}
          title={dialogState.mode === 'create' ? 'New post' : 'Edit post'}
          schema={postFormSchema}
          maxWidthClassName="max-w-2xl"
          defaultValues={{
            title: dialogState.post?.title ?? '',
            content: dialogState.post?.content ?? '',
            status: dialogState.post?.status ?? 'draft',
          }}
          submitLabel={dialogState.mode === 'create' ? 'Publish' : 'Save changes'}
          onSubmit={async (values) => {
            if (dialogState.mode === 'create') {
              await createMutation.mutateAsync(values);
            } else if (dialogState.post) {
              await updateMutation.mutateAsync({ id: dialogState.post._id, data: values });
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
                  { value: 'archived', label: 'Archived' },
                ]}
              />
            </>
          )}
        </FormDialog>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete post"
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
