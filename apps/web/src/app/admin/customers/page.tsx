'use client';

// Customers screen reuses the /users backend module, scoped to role=customer —
// a deliberate reuse decision (see User Management page for staff accounts)
// rather than a duplicate customers-only backend module.
import { useState } from 'react';
import { z } from 'zod';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { SearchInput } from '@/components/shared/SearchInput';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { FormDialog } from '@/components/shared/FormDialog';
import { TextField, SelectField } from '@/components/shared/FormField';
import { createAdminResourceHooks } from '@/lib/use-admin-resource';

interface Customer {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'inactive' | 'suspended';
  isEmailVerified: boolean;
  createdAt: string;
}

const editSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  status: z.enum(['active', 'inactive', 'suspended']),
});
type EditValues = z.infer<typeof editSchema>;

const createSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/[a-z]/, 'Include a lowercase letter')
    .regex(/[A-Z]/, 'Include an uppercase letter')
    .regex(/[0-9]/, 'Include a number'),
});
type CreateValues = z.infer<typeof createSchema>;

interface CreateCustomerPayload {
  name: string;
  email: string;
  password: string;
  role: 'customer';
}

interface UpdateCustomerPayload {
  name?: string;
  email?: string;
  status?: Customer['status'];
}

const { useList, useCreate, useUpdate } = createAdminResourceHooks<Customer, CreateCustomerPayload, UpdateCustomerPayload>(
  'users',
  '/users',
);

export default function AdminCustomersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [editTarget, setEditTarget] = useState<Customer | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const limit = 10;
  const list = useList({ page, limit, search: search || undefined, role: 'customer' });
  const createMutation = useCreate();
  const updateMutation = useUpdate();

  const customers = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<Customer>[] = [
    { header: 'Name', cell: (row) => <span className="font-medium">{row.name}</span> },
    { header: 'Email', cell: (row) => row.email },
    { header: 'Verified', cell: (row) => (row.isEmailVerified ? 'Yes' : 'No') },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    { header: 'Joined', cell: (row) => new Date(row.createdAt).toLocaleDateString() },
    {
      header: 'Actions',
      cell: (row) => (
        <button
          type="button"
          onClick={() => setEditTarget(row)}
          className="text-sm font-medium underline underline-offset-4"
        >
          Edit
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Shoppers registered on the storefront"
        action={
          <button
            type="button"
            onClick={() => setIsCreating(true)}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
          >
            New customer
          </button>
        }
      />

      <div className="mb-4">
        <SearchInput
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search by name or email…"
        />
      </div>

      <DataTable
        columns={columns}
        data={customers}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row.id}
        emptyMessage="No customers yet."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />

      {isCreating && (
        <FormDialog<CreateValues>
          isOpen
          onClose={() => setIsCreating(false)}
          title="New customer"
          schema={createSchema}
          defaultValues={{ name: '', email: '', password: '' }}
          submitLabel="Create"
          onSubmit={async (values) => {
            await createMutation.mutateAsync({ ...values, role: 'customer' });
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
            </>
          )}
        </FormDialog>
      )}

      {editTarget && (
        <FormDialog<EditValues>
          isOpen
          onClose={() => setEditTarget(null)}
          title="Edit customer"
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
    </div>
  );
}
