'use client';

// Store-wide configuration — a singleton document (see Settings.model.ts),
// so this page is a single form, not a list. Managers can view but only
// admins/super_admins can save (mirrors the backend's PATCH RBAC rule).
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/PageHeader';
import { getApiError } from '@/lib/api-error';
import { apiClient } from '@/lib/axios';
import { useAuthStore } from '@/store/auth.store';
import type { ApiResponse } from '@/types';

interface StoreSettings {
  storeName: string;
  storeEmail: string;
  storePhone?: string;
  currency: string;
  defaultTaxPercentage: number;
  maintenanceMode: boolean;
  seoDefaultTitle?: string;
  seoDefaultDescription?: string;
}

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const role = useAuthStore((state) => state.user?.role);
  const canEdit = role === 'super_admin' || role === 'admin';

  const settings = useQuery({
    queryKey: ['settings'],
    queryFn: () => apiClient.get<ApiResponse<StoreSettings>>('/settings').then((r) => r.data.data),
  });

  const [form, setForm] = useState<StoreSettings | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (settings.data) setForm(settings.data);
  }, [settings.data]);

  const updateMutation = useMutation({
    mutationFn: (data: Partial<StoreSettings>) =>
      apiClient.patch<ApiResponse<StoreSettings>>('/settings', data).then((r) => r.data.data),
    onSuccess: (data) => {
      setForm(data);
      setSuccessMessage('Settings saved.');
      setErrorMessage('');
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
    onError: (error) => {
      setErrorMessage(getApiError(error).message);
      setSuccessMessage('');
    },
  });

  if (settings.isLoading || !form) {
    return <p className="text-sm text-muted-foreground">Loading settings…</p>;
  }

  const inputClass =
    'w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent disabled:opacity-60';

  return (
    <div>
      <PageHeader title="Settings" description="Store-wide configuration and defaults" />

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!canEdit || !form) return;
          updateMutation.mutate(form);
        }}
        className="max-w-2xl space-y-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Store name</label>
            <input
              className={inputClass}
              disabled={!canEdit}
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Store email</label>
            <input
              type="email"
              className={inputClass}
              disabled={!canEdit}
              value={form.storeEmail}
              onChange={(e) => setForm({ ...form, storeEmail: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Store phone</label>
            <input
              className={inputClass}
              disabled={!canEdit}
              value={form.storePhone ?? ''}
              onChange={(e) => setForm({ ...form, storePhone: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Currency</label>
            <input
              className={inputClass}
              disabled={!canEdit}
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Default tax (%)</label>
            <input
              type="number"
              step="0.01"
              className={inputClass}
              disabled={!canEdit}
              value={form.defaultTaxPercentage}
              onChange={(e) => setForm({ ...form, defaultTaxPercentage: Number(e.target.value) })}
            />
          </div>
          <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium">
            <input
              type="checkbox"
              disabled={!canEdit}
              checked={form.maintenanceMode}
              onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
              className="h-4 w-4 rounded border-border accent-accent"
            />
            Maintenance mode
          </label>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold">SEO defaults</h2>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Default meta title</label>
              <input
                className={inputClass}
                disabled={!canEdit}
                value={form.seoDefaultTitle ?? ''}
                onChange={(e) => setForm({ ...form, seoDefaultTitle: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Default meta description</label>
              <textarea
                rows={3}
                className={inputClass}
                disabled={!canEdit}
                value={form.seoDefaultDescription ?? ''}
                onChange={(e) => setForm({ ...form, seoDefaultDescription: e.target.value })}
              />
            </div>
          </div>
        </div>

        {successMessage && <p className="text-sm text-green-700">{successMessage}</p>}
        {errorMessage && <p className="text-sm text-red-600">{errorMessage}</p>}

        {canEdit ? (
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground disabled:opacity-60"
          >
            {updateMutation.isPending ? 'Saving…' : 'Save changes'}
          </button>
        ) : (
          <p className="text-xs text-muted-foreground">You have read-only access to settings.</p>
        )}
      </form>
    </div>
  );
}
