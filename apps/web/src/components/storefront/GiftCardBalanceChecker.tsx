'use client';

// Gift card balance checker — client island on the public gift cards page.
// Posts to the public /gift-cards/check-balance endpoint (rate-limited
// server-side) and renders the result inline, matching the ContactForm /
// Newsletter client-form pattern used elsewhere on the storefront.
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { formatCurrency, formatDate } from '@/lib/utils';
import { getApiError } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { checkGiftCardBalance } from '@/features/gift-cards/services';
import type { GiftCardBalance } from '@/features/gift-cards/types';

const balanceCheckSchema = z.object({
  code: z.string().trim().min(6, 'Enter your gift card code').max(24, 'Code is too long'),
});
type BalanceCheckValues = z.infer<typeof balanceCheckSchema>;

const STATUS_LABEL: Record<GiftCardBalance['status'], string> = {
  active: 'Active',
  redeemed: 'Fully redeemed',
  expired: 'Expired',
};

export function GiftCardBalanceChecker() {
  const [result, setResult] = useState<GiftCardBalance | null>(null);
  const [notFound, setNotFound] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BalanceCheckValues>({ resolver: zodResolver(balanceCheckSchema) });

  async function onSubmit(values: BalanceCheckValues) {
    setResult(null);
    setNotFound(false);
    try {
      const balance = await checkGiftCardBalance(values.code);
      setResult(balance);
    } catch (error) {
      const apiError = getApiError(error);
      if (apiError.code === 'RATE_LIMITED') {
        toast.error(apiError.message);
        return;
      }
      setNotFound(true);
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <label htmlFor="gift-card-code" className="sr-only">
            Gift card code
          </label>
          <input
            id="gift-card-code"
            placeholder="GIFT-XXXX-XXXX-XXXX"
            className="h-11 w-full rounded-md border border-border bg-background px-4 text-sm uppercase tracking-wide outline-none focus:ring-2 focus:ring-accent"
            {...register('code')}
          />
          {errors.code && <p className="mt-1 text-xs text-red-600">{errors.code.message}</p>}
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-11 shrink-0 rounded-md bg-primary px-8 text-sm font-medium uppercase tracking-wide text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
        >
          {isSubmitting ? 'Checking…' : 'Check Balance'}
        </button>
      </form>

      {result && (
        <div className="mt-6 rounded-md border border-border bg-muted/30 p-5">
          <p className="text-sm text-muted-foreground">Gift card</p>
          <p className="font-mono text-sm tracking-wide">{result.code}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Balance</p>
              <p className="font-serif text-2xl">{formatCurrency(result.currentBalance)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Status</p>
              <p className="text-sm font-medium">{STATUS_LABEL[result.status]}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Expires</p>
              <p className="text-sm font-medium">{result.expiresAt ? formatDate(result.expiresAt) : 'No expiry'}</p>
            </div>
          </div>
        </div>
      )}

      {notFound && (
        <p className="mt-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          We couldn&apos;t find a gift card with that code. Please double-check it and try again, or{' '}
          <a href="/contact" className="underline underline-offset-4">
            contact our concierge team
          </a>{' '}
          for help.
        </p>
      )}
    </div>
  );
}
