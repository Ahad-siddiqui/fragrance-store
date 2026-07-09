'use client';

// Audit Logs — read-only admin trail viewer (who/what/when/before-after) for
// privileged actions such as role changes and user role/status changes.
// No mutations here: no FormDialog/ConfirmDialog, just a filterable list.
import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { createAdminResourceHooks } from '@/lib/use-admin-resource';

interface AuditLogActor {
  _id: string;
  name: string;
  email: string;
}

interface AuditLog {
  _id: string;
  actor?: AuditLogActor;
  action: string;
  targetType: string;
  targetId: string;
  before?: unknown;
  after?: unknown;
  createdAt: string;
}

const { useList } = createAdminResourceHooks<AuditLog>('audit-logs', '/audit-logs');

export default function AdminAuditLogsPage() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const [targetType, setTargetType] = useState('');

  const limit = 20;
  const list = useList({
    page,
    limit,
    action: action || undefined,
    targetType: targetType || undefined,
  });

  const logs = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<AuditLog>[] = [
    {
      header: 'Actor',
      cell: (row) =>
        row.actor ? (
          <div>
            <div className="font-medium">{row.actor.name}</div>
            <div className="text-xs text-muted-foreground">{row.actor.email}</div>
          </div>
        ) : (
          <span className="text-muted-foreground">Unknown</span>
        ),
    },
    { header: 'Action', cell: (row) => <span className="font-medium">{row.action}</span> },
    { header: 'Target type', cell: (row) => row.targetType },
    {
      header: 'Target ID',
      cell: (row) => (
        <span className="truncate font-mono text-xs" title={row.targetId}>
          {row.targetId.length > 12 ? `${row.targetId.slice(0, 12)}…` : row.targetId}
        </span>
      ),
    },
    {
      header: 'Date',
      cell: (row) => <span className="text-muted-foreground">{new Date(row.createdAt).toLocaleString()}</span>,
    },
  ];

  return (
    <div>
      <PageHeader title="Audit Logs" description="Trail of privileged admin actions across the platform" />

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="text"
          value={action}
          onChange={(event) => {
            setAction(event.target.value);
            setPage(1);
          }}
          placeholder="Filter by action (e.g. role.updated)…"
          className="rounded-md border border-border px-3 py-2 text-sm"
        />
        <input
          type="text"
          value={targetType}
          onChange={(event) => {
            setTargetType(event.target.value);
            setPage(1);
          }}
          placeholder="Filter by target type (e.g. Role, User)…"
          className="rounded-md border border-border px-3 py-2 text-sm"
        />
      </div>

      <DataTable
        columns={columns}
        data={logs}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No audit log entries yet."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />
    </div>
  );
}
