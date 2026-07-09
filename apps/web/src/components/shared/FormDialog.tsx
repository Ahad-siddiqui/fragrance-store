'use client';

// Generic create/edit form dialog: wires react-hook-form + zod + Modal once,
// so every CRUD page (Products, Categories, Brands, Coupons, CMS, Blog,
// Banners, Roles, Users, Settings) supplies only its field markup via the
// render-prop `children`, instead of re-deriving submit/loading/error
// handling each time.
import { useEffect } from 'react';
import { useForm, type DefaultValues, type FieldValues, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { ZodType } from 'zod';
import { Modal } from './Modal';
import { getApiError } from '@/lib/api-error';

interface FormDialogProps<TFieldValues extends FieldValues> {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  schema: ZodType<TFieldValues>;
  defaultValues: DefaultValues<TFieldValues>;
  onSubmit: (values: TFieldValues) => Promise<unknown>;
  children: (form: UseFormReturn<TFieldValues>) => React.ReactNode;
  submitLabel?: string;
  maxWidthClassName?: string;
}

export function FormDialog<TFieldValues extends FieldValues>({
  isOpen,
  onClose,
  title,
  schema,
  defaultValues,
  onSubmit,
  children,
  submitLabel = 'Save',
  maxWidthClassName,
}: FormDialogProps<TFieldValues>) {
  const form = useForm<TFieldValues>({ resolver: zodResolver(schema), defaultValues });
  const {
    handleSubmit,
    reset,
    setError,
    formState: { isSubmitting, errors },
  } = form;

  useEffect(() => {
    if (isOpen) reset(defaultValues);
    // Reset only when the dialog opens (or a different record is targeted),
    // not on every defaultValues object identity change from re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, reset]);

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
      onClose();
    } catch (error) {
      setError('root', { message: getApiError(error).message });
    }
  });

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidthClassName={maxWidthClassName}>
      <form onSubmit={submit} noValidate className="space-y-4">
        {children(form)}
        {errors.root?.message && <p className="text-sm text-red-600">{errors.root.message}</p>}
        <div className="mt-2 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground disabled:opacity-60"
          >
            {isSubmitting ? 'Saving…' : submitLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
