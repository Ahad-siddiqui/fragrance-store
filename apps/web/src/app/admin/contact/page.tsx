'use client';

// Admin "Contact" inbox — read-only submissions from the public /contact
// form. No create dialog (messages only ever originate from the storefront);
// admins can view the full message, move it through new -> read -> responded,
// or delete spam.
import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { SearchInput } from '@/components/shared/SearchInput';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Modal } from '@/components/shared/Modal';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { createAdminResourceHooks } from '@/lib/use-admin-resource';

interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'responded';
  createdAt: string;
}

const { useList, useUpdate, useRemove } = createAdminResourceHooks<ContactMessage>('contact', '/contact');

export default function AdminContactPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [viewTarget, setViewTarget] = useState<ContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const limit = 10;
  const list = useList({ page, limit, search: search || undefined });
  const updateMutation = useUpdate();
  const removeMutation = useRemove();

  const messages = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  async function openMessage(row: ContactMessage) {
    setViewTarget(row);
    if (row.status === 'new') {
      await updateMutation.mutateAsync({ id: row._id, data: { status: 'read' } });
    }
  }

  const columns: DataTableColumn<ContactMessage>[] = [
    {
      header: 'From',
      cell: (row) => (
        <div>
          <p className="font-medium">{row.name}</p>
          <p className="text-xs text-muted-foreground">{row.email}</p>
        </div>
      ),
    },
    { header: 'Subject', cell: (row) => <span>{row.subject}</span> },
    { header: 'Received', cell: (row) => new Date(row.createdAt).toLocaleDateString() },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => openMessage(row)}
            className="text-sm font-medium underline underline-offset-4"
          >
            View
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
      <PageHeader title="Contact Messages" description="Submissions from the storefront contact form" />

      <div className="mb-4">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search messages…"
        />
      </div>

      <DataTable
        columns={columns}
        data={messages}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No messages yet."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      {viewTarget && (
        <Modal isOpen onClose={() => setViewTarget(null)} title={viewTarget.subject}>
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              <p>
                <span className="font-medium text-foreground">{viewTarget.name}</span> — {viewTarget.email}
              </p>
              <p>{new Date(viewTarget.createdAt).toLocaleString()}</p>
            </div>
            <p className="whitespace-pre-line rounded-md border border-border bg-muted/40 p-4 text-sm">
              {viewTarget.message}
            </p>
            <div className="flex items-center justify-between gap-3">
              <a
                href={`mailto:${viewTarget.email}?subject=Re: ${encodeURIComponent(viewTarget.subject)}`}
                className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
              >
                Reply by email
              </a>
              <button
                type="button"
                disabled={updateMutation.isPending || viewTarget.status === 'responded'}
                onClick={async () => {
                  await updateMutation.mutateAsync({ id: viewTarget._id, data: { status: 'responded' } });
                  setViewTarget(null);
                }}
                className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
              >
                Mark as responded
              </button>
            </div>
          </div>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete message"
        description={`This will permanently remove the message from "${deleteTarget?.name}".`}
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
