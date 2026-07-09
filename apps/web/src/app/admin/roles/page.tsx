'use client';

// Role Management — composable permission sets. Mutations are super_admin
// only server-side; this UI still renders for admins (read access) but
// hides write actions for non-super_admins to match the RBAC contract.
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { FormDialog } from '@/components/shared/FormDialog';
import { TextField } from '@/components/shared/FormField';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { createAdminResourceHooks } from '@/lib/use-admin-resource';
import { apiClient } from '@/lib/axios';
import { useAuthStore } from '@/store/auth.store';
import type { ApiResponse } from '@/types';

interface Role {
  _id: string;
  name: string;
  permissions: string[];
  status: 'active' | 'inactive';
}

const roleFormSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(50),
  permissions: z.array(z.string()),
});
type RoleFormValues = z.infer<typeof roleFormSchema>;

const { useList, useCreate, useUpdate, useRemove } = createAdminResourceHooks<Role>('roles', '/roles');

export default function AdminRolesPage() {
  const [page, setPage] = useState(1);
  const [dialogState, setDialogState] = useState<{ mode: 'create' | 'edit'; role?: Role } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);
  const canWrite = useAuthStore((state) => state.user?.role) === 'super_admin';

  const limit = 10;
  const list = useList({ page, limit });
  const permissions = useQuery({
    queryKey: ['roles', 'permissions'],
    queryFn: () => apiClient.get<ApiResponse<string[]>>('/roles/permissions').then((r) => r.data.data),
  });
  const createMutation = useCreate();
  const updateMutation = useUpdate();
  const removeMutation = useRemove();

  const roles = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };
  const allPermissions = permissions.data ?? [];

  const columns: DataTableColumn<Role>[] = [
    { header: 'Name', cell: (row) => <span className="font-medium">{row.name}</span> },
    { header: 'Permissions', cell: (row) => `${row.permissions.length} granted` },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) =>
        canWrite ? (
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setDialogState({ mode: 'edit', role: row })}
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
        ) : (
          <span className="text-xs text-muted-foreground">View only</span>
        ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Roles"
        description="Permission sets assigned to staff accounts"
        action={
          canWrite && (
            <button
              type="button"
              onClick={() => setDialogState({ mode: 'create' })}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
            >
              New role
            </button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={roles}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No custom roles yet."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      {dialogState && (
        <FormDialog<RoleFormValues>
          isOpen
          onClose={() => setDialogState(null)}
          title={dialogState.mode === 'create' ? 'New role' : 'Edit role'}
          schema={roleFormSchema}
          maxWidthClassName="max-w-xl"
          defaultValues={{
            name: dialogState.role?.name ?? '',
            permissions: dialogState.role?.permissions ?? [],
          }}
          submitLabel={dialogState.mode === 'create' ? 'Create' : 'Save changes'}
          onSubmit={async (values) => {
            if (dialogState.mode === 'create') {
              await createMutation.mutateAsync(values);
            } else if (dialogState.role) {
              await updateMutation.mutateAsync({ id: dialogState.role._id, data: values });
            }
          }}
        >
          {({ register, watch, setValue, formState: { errors } }) => {
            const selected = watch('permissions') ?? [];
            const toggle = (permission: string) => {
              setValue(
                'permissions',
                selected.includes(permission)
                  ? selected.filter((value) => value !== permission)
                  : [...selected, permission],
                { shouldDirty: true },
              );
            };
            return (
              <>
                <TextField label="Role name" registration={register('name')} error={errors.name} />
                <div>
                  <p className="mb-1.5 block text-sm font-medium">Permissions</p>
                  <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto rounded-md border border-border p-3">
                    {allPermissions.map((permission) => (
                      <label key={permission} className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={selected.includes(permission)}
                          onChange={() => toggle(permission)}
                          className="h-3.5 w-3.5 rounded border-border accent-accent"
                        />
                        {permission}
                      </label>
                    ))}
                  </div>
                </div>
              </>
            );
          }}
        </FormDialog>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete role"
        description={`This will permanently remove the role "${deleteTarget?.name}".`}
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
