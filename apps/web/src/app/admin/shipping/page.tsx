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
import { TextField, TextareaField, SelectField } from '@/components/shared/FormField';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { createAdminResourceHooks } from '@/lib/use-admin-resource';

interface ShippingZone {
  _id: string;
  name: string;
  regions: string[];
  status: 'active' | 'inactive';
}

interface ShippingMethod {
  _id: string;
  zone: string;
  name: string;
  rate: number;
  status: 'active' | 'inactive';
}

const zoneFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  regions: z.string().trim().min(1, 'At least one region is required'),
  status: z.enum(['active', 'inactive']),
});
type ZoneFormValues = z.infer<typeof zoneFormSchema>;

const methodFormSchema = z.object({
  zone: z.string().min(1, 'Zone is required'),
  name: z.string().trim().min(1, 'Name is required').max(100),
  rate: z.coerce.number().min(0, 'Rate must be zero or greater'),
  status: z.enum(['active', 'inactive']),
});
type MethodFormValues = z.infer<typeof methodFormSchema>;

const {
  useList: useZoneList,
  useCreate: useCreateZone,
  useUpdate: useUpdateZone,
  useRemove: useRemoveZone,
  api: zonesApi,
} = createAdminResourceHooks<ShippingZone>('shipping-zones', '/shipping/zones');

const {
  useList: useMethodList,
  useCreate: useCreateMethod,
  useUpdate: useUpdateMethod,
  useRemove: useRemoveMethod,
} = createAdminResourceHooks<ShippingMethod>('shipping-methods', '/shipping/methods');

export default function AdminShippingPage() {
  // --- Zones section state ---------------------------------------------
  const [zonePage, setZonePage] = useState(1);
  const [zoneSearch, setZoneSearch] = useState('');
  const [zoneDialogState, setZoneDialogState] = useState<{ mode: 'create' | 'edit'; zone?: ShippingZone } | null>(
    null,
  );
  const [zoneDeleteTarget, setZoneDeleteTarget] = useState<ShippingZone | null>(null);

  // --- Methods section state ---------------------------------------------
  const [methodPage, setMethodPage] = useState(1);
  const [methodSearch, setMethodSearch] = useState('');
  const [methodDialogState, setMethodDialogState] = useState<{
    mode: 'create' | 'edit';
    method?: ShippingMethod;
  } | null>(null);
  const [methodDeleteTarget, setMethodDeleteTarget] = useState<ShippingMethod | null>(null);

  const limit = 10;

  const zoneList = useZoneList({ page: zonePage, limit, search: zoneSearch || undefined });
  // Separate, unpaginated fetch to populate the method form's zone dropdown
  // and the methods table's zone-name column.
  const allZones = useQuery({
    queryKey: ['shipping-zones', 'all-for-select'],
    queryFn: () => zonesApi.list({ limit: 200 }),
  });
  const createZoneMutation = useCreateZone();
  const updateZoneMutation = useUpdateZone();
  const removeZoneMutation = useRemoveZone();

  const methodList = useMethodList({ page: methodPage, limit, search: methodSearch || undefined });
  const createMethodMutation = useCreateMethod();
  const updateMethodMutation = useUpdateMethod();
  const removeMethodMutation = useRemoveMethod();

  const zones = zoneList.data?.data ?? [];
  const zoneMeta = zoneList.data?.meta ?? { page: 1, limit, total: 0 };
  const zoneOptions = allZones.data?.data ?? [];
  const zoneNameById = new Map(zoneOptions.map((zone) => [zone._id, zone.name]));

  const methods = methodList.data?.data ?? [];
  const methodMeta = methodList.data?.meta ?? { page: 1, limit, total: 0 };

  const zoneColumns: DataTableColumn<ShippingZone>[] = [
    { header: 'Name', cell: (row) => <span className="font-medium">{row.name}</span> },
    {
      header: 'Regions',
      cell: (row) => <span className="text-muted-foreground">{row.regions.join(', ')}</span>,
    },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setZoneDialogState({ mode: 'edit', zone: row })}
            className="text-sm font-medium underline underline-offset-4"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => setZoneDeleteTarget(row)}
            className="text-sm font-medium text-red-600 underline underline-offset-4"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  const methodColumns: DataTableColumn<ShippingMethod>[] = [
    { header: 'Name', cell: (row) => <span className="font-medium">{row.name}</span> },
    { header: 'Zone', cell: (row) => zoneNameById.get(row.zone) ?? '—' },
    { header: 'Rate', cell: (row) => <span>${row.rate.toFixed(2)}</span> },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setMethodDialogState({ mode: 'edit', method: row })}
            className="text-sm font-medium underline underline-offset-4"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => setMethodDeleteTarget(row)}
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
        title="Shipping"
        description="Zones group regions; methods define the per-zone rates charged at checkout"
      />

      <section className="mb-10">
        <PageHeader
          title="Zones"
          description="Regions grouped for shipping-rate purposes"
          action={
            <button
              type="button"
              onClick={() => setZoneDialogState({ mode: 'create' })}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
            >
              New zone
            </button>
          }
        />

        <div className="mb-4">
          <SearchInput
            onSearch={(value) => {
              setZoneSearch(value);
              setZonePage(1);
            }}
            placeholder="Search zones…"
          />
        </div>

        <DataTable
          columns={zoneColumns}
          data={zones}
          isLoading={zoneList.isLoading}
          isError={zoneList.isError}
          getRowKey={(row) => row._id}
          emptyMessage="No shipping zones yet. Create the first one to get started."
        />
        <Pagination page={zoneMeta.page} limit={zoneMeta.limit} total={zoneMeta.total} onPageChange={setZonePage} />
      </section>

      <section>
        <PageHeader
          title="Methods"
          description="Named shipping rates offered within a zone"
          action={
            <button
              type="button"
              onClick={() => setMethodDialogState({ mode: 'create' })}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
            >
              New method
            </button>
          }
        />

        <div className="mb-4">
          <SearchInput
            onSearch={(value) => {
              setMethodSearch(value);
              setMethodPage(1);
            }}
            placeholder="Search methods…"
          />
        </div>

        <DataTable
          columns={methodColumns}
          data={methods}
          isLoading={methodList.isLoading}
          isError={methodList.isError}
          getRowKey={(row) => row._id}
          emptyMessage="No shipping methods yet. Create the first one to get started."
        />
        <Pagination
          page={methodMeta.page}
          limit={methodMeta.limit}
          total={methodMeta.total}
          onPageChange={setMethodPage}
        />
      </section>

      {zoneDialogState && (
        <FormDialog<ZoneFormValues>
          isOpen
          onClose={() => setZoneDialogState(null)}
          title={zoneDialogState.mode === 'create' ? 'New zone' : 'Edit zone'}
          schema={zoneFormSchema}
          defaultValues={{
            name: zoneDialogState.zone?.name ?? '',
            regions: zoneDialogState.zone?.regions.join(', ') ?? '',
            status: zoneDialogState.zone?.status ?? 'active',
          }}
          submitLabel={zoneDialogState.mode === 'create' ? 'Create' : 'Save changes'}
          onSubmit={async (values) => {
            const payload = {
              name: values.name,
              regions: values.regions
                .split(',')
                .map((region) => region.trim())
                .filter(Boolean),
              status: values.status,
            };
            if (zoneDialogState.mode === 'create') {
              await createZoneMutation.mutateAsync(payload);
            } else if (zoneDialogState.zone) {
              await updateZoneMutation.mutateAsync({ id: zoneDialogState.zone._id, data: payload });
            }
          }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <TextField label="Name" registration={register('name')} error={errors.name} />
              <TextareaField
                label="Regions (comma-separated)"
                registration={register('regions')}
                error={errors.regions}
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
        isOpen={!!zoneDeleteTarget}
        title="Delete zone"
        description={`This will permanently remove "${zoneDeleteTarget?.name}". Methods referencing it will need reassignment.`}
        isLoading={removeZoneMutation.isPending}
        onCancel={() => setZoneDeleteTarget(null)}
        onConfirm={async () => {
          if (!zoneDeleteTarget) return;
          await removeZoneMutation.mutateAsync(zoneDeleteTarget._id);
          setZoneDeleteTarget(null);
        }}
      />

      {methodDialogState && (
        <FormDialog<MethodFormValues>
          isOpen
          onClose={() => setMethodDialogState(null)}
          title={methodDialogState.mode === 'create' ? 'New method' : 'Edit method'}
          schema={methodFormSchema}
          defaultValues={{
            zone: methodDialogState.method?.zone ?? '',
            name: methodDialogState.method?.name ?? '',
            rate: methodDialogState.method?.rate ?? 0,
            status: methodDialogState.method?.status ?? 'active',
          }}
          submitLabel={methodDialogState.mode === 'create' ? 'Create' : 'Save changes'}
          onSubmit={async (values) => {
            if (methodDialogState.mode === 'create') {
              await createMethodMutation.mutateAsync(values);
            } else if (methodDialogState.method) {
              await updateMethodMutation.mutateAsync({ id: methodDialogState.method._id, data: values });
            }
          }}
        >
          {({ register, formState: { errors } }) => (
            <>
              <SelectField
                label="Zone"
                registration={register('zone')}
                error={errors.zone}
                placeholder="Select a zone"
                options={zoneOptions.map((zone) => ({ value: zone._id, label: zone.name }))}
              />
              <TextField label="Name" registration={register('name')} error={errors.name} />
              <TextField label="Rate" type="number" registration={register('rate')} error={errors.rate} />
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
        isOpen={!!methodDeleteTarget}
        title="Delete method"
        description={`This will permanently remove "${methodDeleteTarget?.name}".`}
        isLoading={removeMethodMutation.isPending}
        onCancel={() => setMethodDeleteTarget(null)}
        onConfirm={async () => {
          if (!methodDeleteTarget) return;
          await removeMethodMutation.mutateAsync(methodDeleteTarget._id);
          setMethodDeleteTarget(null);
        }}
      />
    </div>
  );
}
