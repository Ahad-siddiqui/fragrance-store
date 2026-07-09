'use client';

// Admin notifications — a compose panel to broadcast/target-send in-app
// notifications, plus a read-only history table of everything sent so far
// (mirrors apps/web/src/app/admin/brands/page.tsx's list/paginate/delete
// shell; there is no edit dialog since a sent notification is immutable).
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { SearchInput } from '@/components/shared/SearchInput';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { TextField, TextareaField, SelectField } from '@/components/shared/FormField';
import { createAdminResourceHooks } from '@/lib/use-admin-resource';
import { useSendNotification } from '@/features/notifications/hooks';
import { getApiError } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { formatDate, cn } from '@/lib/utils';
import type { Notification } from '@/features/notifications/types';

const composeSchema = z
  .object({
    target: z.enum(['all', 'user']),
    email: z.string().trim().optional(),
    type: z.string().trim().min(1, 'Type is required').max(50),
    message: z.string().trim().min(1, 'Message is required').max(1000),
  })
  .refine((data) => data.target !== 'user' || z.string().email().safeParse(data.email).success, {
    message: 'Enter a valid customer email',
    path: ['email'],
  });
type ComposeValues = z.infer<typeof composeSchema>;

const { useList, useRemove } = createAdminResourceHooks<Notification>('admin-notifications', '/notifications');

function recipientLabel(user: Notification['user']) {
  if (!user) return '—';
  if (typeof user === 'string') return user;
  return (
    <div>
      <p className="font-medium">{user.name}</p>
      <p className="text-xs text-muted-foreground">{user.email}</p>
    </div>
  );
}

export default function AdminNotificationsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Notification | null>(null);

  const limit = 10;
  const list = useList({ page, limit, search: search || undefined });
  const removeMutation = useRemove();
  const sendMutation = useSendNotification();
  const queryClient = useQueryClient();

  const notifications = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ComposeValues>({
    resolver: zodResolver(composeSchema),
    defaultValues: { target: 'all', email: '', type: '', message: '' },
  });
  const target = watch('target');

  const onSubmit = handleSubmit(async (values) => {
    try {
      await sendMutation.mutateAsync({
        type: values.type,
        message: values.message,
        target: values.target,
        email: values.target === 'user' ? values.email : undefined,
      });
      toast.success(values.target === 'all' ? 'Notification broadcast to all customers.' : 'Notification sent.');
      reset({ target: values.target, email: '', type: '', message: '' });
      queryClient.invalidateQueries({ queryKey: ['admin-notifications', 'list'] });
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  });

  const columns: DataTableColumn<Notification>[] = [
    { header: 'Message', cell: (row) => <span className="line-clamp-2 max-w-xs">{row.message}</span> },
    { header: 'Type', cell: (row) => <span className="text-muted-foreground">{row.type}</span> },
    { header: 'Recipient', cell: (row) => recipientLabel(row.user) },
    {
      header: 'Status',
      cell: (row) => (
        <span className={cn('text-xs font-medium', row.isRead ? 'text-muted-foreground' : 'text-accent')}>
          {row.isRead ? 'Read' : 'Unread'}
        </span>
      ),
    },
    { header: 'Date', cell: (row) => <span className="text-muted-foreground">{formatDate(row.createdAt)}</span> },
    {
      header: 'Actions',
      cell: (row) => (
        <button
          type="button"
          onClick={() => setDeleteTarget(row)}
          className="text-sm font-medium text-red-600 underline underline-offset-4"
        >
          Delete
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Notifications" description="Send in-app notifications to customers and review send history" />

      <form
        onSubmit={onSubmit}
        className="mb-8 space-y-4 rounded-lg border border-border p-4"
      >
        <h2 className="font-serif text-lg">Compose</h2>

        <SelectField
          label="Target"
          registration={register('target')}
          error={errors.target}
          options={[
            { value: 'all', label: 'All customers' },
            { value: 'user', label: 'Specific user' },
          ]}
        />

        {target === 'user' && (
          <TextField label="Customer email" type="email" registration={register('email')} error={errors.email} />
        )}

        <TextField label="Type" placeholder="e.g. order_update, promotion" registration={register('type')} error={errors.type} />

        <TextareaField label="Message" registration={register('message')} error={errors.message} />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground disabled:opacity-60"
          >
            {isSubmitting ? 'Sending…' : 'Send notification'}
          </button>
        </div>
      </form>

      <div className="mb-4">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search sent notifications…"
        />
      </div>

      <DataTable
        columns={columns}
        data={notifications}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No notifications have been sent yet."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete notification"
        description="This will permanently remove this notification from the recipient's history."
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
