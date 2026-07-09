'use client';

// Reusable address create/edit form — used both inline during checkout and
// on the /account/addresses management page.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TextField, CheckboxField } from '@/components/shared/FormField';
import { addressSchema, type AddressFormValues } from '../schemas';
import type { Address } from '../types';

interface AddressFormProps {
  defaultValues?: Partial<Address>;
  onSubmit: (values: AddressFormValues) => void;
  isSubmitting?: boolean;
  submitLabel?: string;
  onCancel?: () => void;
}

export function AddressForm({ defaultValues, onSubmit, isSubmitting, submitLabel = 'Save Address', onCancel }: AddressFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      fullName: defaultValues?.fullName ?? '',
      phone: defaultValues?.phone ?? '',
      line1: defaultValues?.line1 ?? '',
      line2: defaultValues?.line2 ?? '',
      city: defaultValues?.city ?? '',
      state: defaultValues?.state ?? '',
      postalCode: defaultValues?.postalCode ?? '',
      country: defaultValues?.country ?? '',
      isDefault: defaultValues?.isDefault ?? false,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Full name" registration={register('fullName')} error={errors.fullName} />
        <TextField label="Phone" registration={register('phone')} error={errors.phone} type="tel" />
      </div>
      <TextField label="Address line 1" registration={register('line1')} error={errors.line1} />
      <TextField label="Address line 2 (optional)" registration={register('line2')} error={errors.line2} />
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField label="City" registration={register('city')} error={errors.city} />
        <TextField label="State / Province" registration={register('state')} error={errors.state} />
        <TextField label="Postal code" registration={register('postalCode')} error={errors.postalCode} />
      </div>
      <TextField label="Country" registration={register('country')} error={errors.country} />
      <CheckboxField label="Set as default address" registration={register('isDefault')} />

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-11 flex-1 rounded-md bg-primary text-sm font-medium uppercase tracking-wide text-primary-foreground disabled:opacity-60"
        >
          {isSubmitting ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="h-11 rounded-md border border-border px-6 text-sm">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
