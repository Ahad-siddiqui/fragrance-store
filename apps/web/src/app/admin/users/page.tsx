'use client';

// User Management — staff accounts (super_admin/admin/manager). Reuses the
// same /users backend module as the Customers screen (role-filtered), plus a
// dedicated "Change role" action against PATCH /users/:id/role, which is
// restricted to super_admin server-side and self-modification-proof.
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { SearchInput } from '@/components/shared/SearchInput';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { FormDialog } from '@/components/shared/FormDialog';
import { TextField, SelectField } from '@/components/shared/FormField';
import { createAdminResourceHooks } from '@/lib/use-admin-resource';
import { apiClient } from '@/lib/axios';
import { useAuthStore } from '@/store/auth.store';
import type { ApiResponse } from '@/types';

type StaffRole = 'super_admin' | 'admin' | 'manager';

interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: StaffRole | 'customer';
  status: 'active' | 'inactive' | 'suspended';
  isEmailVerified: boolean;
  createdAt: string;
}

const STAFF_ROLES: StaffRole[] = ['super_admin', 'admin', 'manager'];

const createSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/[a-z]/, 'Include a lowercase letter')
    .regex(/[A-Z]/, 'Include an uppercase letter')
    .regex(/[0-9]/, 'Include a number'),
  role: z.enum(['super_admin', 'admin', 'manager']),
});
type CreateValues = z.infer<typeof createSchema>;

const editSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  status: z.enum(['active', 'inactive', 'suspended']),
});
type EditValues = z.infer<typeof editSchema>;

const roleSchema = z.object({ role: z.enum(['super_admin', 'admin', 'manager']) });
type RoleValues = z.infer<typeof roleSchema>;

interface CreateStaffPayload {
  name: string;
  email: string;
  password: string;
  role: StaffRole;
}

interface UpdateStaffPayload {
  name?: string;
  email?: string;
  status?: StaffUser['status'];
}

const { useList, useCreate, useUpdate } = createAdminResourceHooks<StaffUser, CreateStaffPayload, UpdateStaffPayload>(
  'users',
  '/users',
);

export default function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [editTarget, setEditTarget] = useState<StaffUser | null>(null);
  const [roleTarget, setRoleTarget] = useState<StaffUser | null>(null);
  const currentUserId = useAuthStore((state) => state.user?.id);
  const currentRole = useAuthStore((state) => state.user?.role);
  const isSuperAdmin = currentRole === 'super_admin';
  const queryClient = useQueryClient();

  const limit = 10;
  const list = useList({ page, limit, search: search || undefined, role: roleFilter || undefined });
  const createMutation = useCreate();
  const updateMutation = useUpdate();

  const changeRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: StaffRole }) =>
      apiClient.patch<ApiResponse<StaffUser>>(`/users/${id}/role`, { role }).then((r) => r.data.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users', 'list'] });
      setRoleTarget(null);
    },
  });

  const staffOnly = (list.data?.data ?? []).filter((user) => STAFF_ROLES.includes(user.role as StaffRole));
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<StaffUser>[] = [
    { header: 'Name', cell: (row) => <span className="font-medium">{row.name}</span> },
    { header: 'Email', cell: (row) => row.email },
    { header: 'Role', cell: (row) => <span className="capitalize">{row.role.replace('_', ' ')}</span> },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setEditTarget(row)}
            className="text-sm font-medium underline underline-offset-4"
          >
            Edit
          </button>
          {isSuperAdmin && row.id !== currentUserId && (
            <button
              type="button"
              onClick={() => setRoleTarget(row)}
              className="text-sm font-medium underline underline-offset-4"
            >
              Change role
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="User management"
        description="Staff accounts with elevated dashboard access"
        action={
          <button
            type="button"
            onClick={() => setIsCreating(true)}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
          >
            New staff user
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search by name or email…"
        />
        <select
          value={roleFilter}
          onChange={(event) => {
            setRoleFilter(event.target.value);
            setPage(1);
          }}
          className="rounded-md border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="">All staff roles</option>
          {STAFF_ROLES.map((value) => (
            <option key={value} value={value} className="capitalize">
              {value.replace('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={staffOnly}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row.id}
        emptyMessage="No staff accounts found."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      {isCreating && (
        <FormDialog<CreateValues>
          isOpen
          onClose={() => setIsCreating(false)}
          title="New staff user"
          schema={createSchema}
          defaultValues={{ name: '', email: '', password: '', role: 'manager' }}
          submitLabel="Create"
          onSubmit={async (values) => {
            await createMutation.mutateAsync(values);
          }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <TextField label="Full name" registration={register('name')} error={errors.name} />
              <TextField label="Email" type="email" registration={register('email')} error={errors.email} />
              <TextField
                label="Temporary password"
                type="password"
                registration={register('password')}
                error={errors.password}
              />
              <SelectField
                label="Role"
                registration={register('role')}
                error={errors.role}
                options={STAFF_ROLES.map((value) => ({ value, label: value.replace('_', ' ') }))}
              />
            </>
          )}
        </FormDialog>
      )}

      {editTarget && (
        <FormDialog<EditValues>
          isOpen
          onClose={() => setEditTarget(null)}
          title="Edit staff user"
          schema={editSchema}
          defaultValues={{ name: editTarget.name, email: editTarget.email, status: editTarget.status }}
          submitLabel="Save changes"
          onSubmit={async (values) => {
            await updateMutation.mutateAsync({ id: editTarget.id, data: values });
          }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <TextField label="Full name" registration={register('name')} error={errors.name} />
              <TextField label="Email" type="email" registration={register('email')} error={errors.email} />
              <SelectField
                label="Status"
                registration={register('status')}
                error={errors.status}
                options={[
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' },
                  { value: 'suspended', label: 'Suspended' },
                ]}
              />
            </>
          )}
        </FormDialog>
      )}

      {roleTarget && (
        <FormDialog<RoleValues>
          isOpen
          onClose={() => setRoleTarget(null)}
          title={`Change role — ${roleTarget.name}`}
          schema={roleSchema}
          defaultValues={{ role: (roleTarget.role as StaffRole) ?? 'manager' }}
          submitLabel="Update role"
          onSubmit={async (values) => {
            await changeRole.mutateAsync({ id: roleTarget.id, role: values.role });
          }}
        >
          {({ register, formState: { errors } }) => (
            <SelectField
              label="Role"
              registration={register('role')}
              error={errors.role}
              options={STAFF_ROLES.map((value) => ({ value, label: value.replace('_', ' ') }))}
            />
          )}
        </FormDialog>
      )}
    </div>
  );
}
