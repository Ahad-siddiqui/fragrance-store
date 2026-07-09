// Lightweight, uncontrolled form-field wrappers for react-hook-form's
// `register()` output. Kept intentionally simple (no Controller/context
// dependency) since every admin form field so far is a plain input, select,
// textarea, or checkbox — reach for react-hook-form's <Controller> directly
// in a page if a field ever needs a fully controlled third-party widget.
import type { FieldError, UseFormRegisterReturn } from 'react-hook-form';

interface FieldShellProps {
  label: string;
  htmlFor: string;
  error?: FieldError;
  children: React.ReactNode;
}

function FieldShell({ label, htmlFor, error, children }: FieldShellProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error?.message && <p className="mt-1 text-xs text-red-600">{error.message}</p>}
    </div>
  );
}

interface BaseFieldProps {
  label: string;
  registration: UseFormRegisterReturn;
  error?: FieldError;
  type?: string;
  placeholder?: string;
}

export function TextField({ label, registration, error, type = 'text', placeholder }: BaseFieldProps) {
  return (
    <FieldShell label={label} htmlFor={registration.name} error={error}>
      <input
        id={registration.name}
        type={type}
        placeholder={placeholder}
        className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
        {...registration}
      />
    </FieldShell>
  );
}

export function TextareaField({
  label,
  registration,
  error,
  rows = 4,
}: Omit<BaseFieldProps, 'type'> & { rows?: number }) {
  return (
    <FieldShell label={label} htmlFor={registration.name} error={error}>
      <textarea
        id={registration.name}
        rows={rows}
        className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
        {...registration}
      />
    </FieldShell>
  );
}

interface SelectFieldProps extends Omit<BaseFieldProps, 'type' | 'placeholder'> {
  options: { value: string; label: string }[];
  placeholder?: string;
}

export function SelectField({ label, registration, error, options, placeholder }: SelectFieldProps) {
  return (
    <FieldShell label={label} htmlFor={registration.name} error={error}>
      <select
        id={registration.name}
        className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
        {...registration}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function CheckboxField({
  label,
  registration,
}: {
  label: string;
  registration: UseFormRegisterReturn;
}) {
  return (
    <label htmlFor={registration.name} className="flex items-center gap-2 text-sm font-medium">
      <input
        id={registration.name}
        type="checkbox"
        className="h-4 w-4 rounded border-border accent-accent"
        {...registration}
      />
      {label}
    </label>
  );
}
