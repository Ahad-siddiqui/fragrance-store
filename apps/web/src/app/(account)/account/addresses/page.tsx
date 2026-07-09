'use client';

// Address book management — list + add/edit via the shared AddressForm,
// also reused inline during checkout.
import { useState } from 'react';
import { Loader2, MapPin, Pencil, Trash2, Plus } from 'lucide-react';
import { useAddresses, useCreateAddress, useUpdateAddress, useRemoveAddress } from '@/features/addresses/hooks';
import { AddressForm } from '@/features/addresses/components/AddressForm';
import { toast } from '@/lib/toast';
import { getApiError } from '@/lib/api-error';
import type { Address } from '@/features/addresses/types';
import type { AddressFormValues } from '@/features/addresses/schemas';

export default function AccountAddressesPage() {
  const { data: addresses, isLoading } = useAddresses();
  const createAddress = useCreateAddress();
  const updateAddress = useUpdateAddress();
  const removeAddress = useRemoveAddress();

  const [formState, setFormState] = useState<'closed' | 'create' | string>('closed');

  function handleCreate(values: AddressFormValues) {
    createAddress.mutate(values, {
      onSuccess: () => {
        toast.success('Address added');
        setFormState('closed');
      },
      onError: (error) => toast.error(getApiError(error).message),
    });
  }

  function handleUpdate(id: string, values: AddressFormValues) {
    updateAddress.mutate(
      { id, data: values },
      {
        onSuccess: () => {
          toast.success('Address updated');
          setFormState('closed');
        },
        onError: (error) => toast.error(getApiError(error).message),
      },
    );
  }

  function handleDelete(id: string) {
    if (!confirm('Remove this address?')) return;
    removeAddress.mutate(id, {
      onSuccess: () => toast.success('Address removed'),
      onError: (error) => toast.error(getApiError(error).message),
    });
  }

  const editing: Address | undefined = addresses?.find((a) => a._id === formState);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-2xl">Your Addresses</h1>
        {formState === 'closed' && (
          <button
            type="button"
            onClick={() => setFormState('create')}
            className="flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm hover:bg-muted"
          >
            <Plus size={16} />
            Add Address
          </button>
        )}
      </div>

      {formState === 'create' && (
        <div className="mb-8 rounded-md border border-border p-6">
          <AddressForm onSubmit={handleCreate} isSubmitting={createAddress.isPending} onCancel={() => setFormState('closed')} />
        </div>
      )}

      {editing && (
        <div className="mb-8 rounded-md border border-border p-6">
          <AddressForm
            defaultValues={editing}
            onSubmit={(values) => handleUpdate(editing._id, values)}
            isSubmitting={updateAddress.isPending}
            onCancel={() => setFormState('closed')}
            submitLabel="Update Address"
          />
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-muted-foreground" />
        </div>
      ) : !addresses || addresses.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
          <MapPin size={32} />
          <p>No saved addresses yet.</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <li key={address._id} className="rounded-md border border-border p-4 text-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium">
                    {address.fullName}
                    {address.isDefault && <span className="ml-2 text-xs font-normal text-accent">Default</span>}
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    {address.line1}
                    {address.line2 ? `, ${address.line2}` : ''}, {address.city}
                    {address.state ? `, ${address.state}` : ''} {address.postalCode}, {address.country}
                  </p>
                  <p className="text-muted-foreground">{address.phone}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setFormState(address._id)} aria-label="Edit address" className="text-muted-foreground hover:text-foreground">
                    <Pencil size={16} />
                  </button>
                  <button type="button" onClick={() => handleDelete(address._id)} aria-label="Delete address" className="text-muted-foreground hover:text-red-600">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
