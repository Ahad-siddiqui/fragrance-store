'use client';

// Referrals — client component (per-user data, no SEO value). Shows the
// customer's own shareable code/link, a small form to redeem someone
// else's code, and a history table of people they've successfully
// referred. Mirrors account/orders/page.tsx for page-shell styling.
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Copy, Check, Gift } from 'lucide-react';
import { useMyReferralCode, useMyReferralHistory, useRedeemReferral } from '@/features/referrals/hooks';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { getApiError } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { formatDate } from '@/lib/utils';

const redeemSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(4, 'Enter the code you received')
    .max(24, 'Code is too long'),
});
type RedeemValues = z.infer<typeof redeemSchema>;

function buildReferralLink(code: string): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? '';
  return `${siteUrl}/register?ref=${code}`;
}

export default function AccountReferralsPage() {
  const [page, setPage] = useState(1);
  const [copied, setCopied] = useState(false);

  const { data: referralCode, isLoading: isCodeLoading } = useMyReferralCode();
  const { data: historyResponse, isLoading: isHistoryLoading } = useMyReferralHistory(page);
  const redeemMutation = useRedeemReferral();

  const history = historyResponse?.data ?? [];
  const meta = historyResponse?.meta;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RedeemValues>({ resolver: zodResolver(redeemSchema) });

  async function handleCopy() {
    if (!referralCode) return;
    try {
      await navigator.clipboard.writeText(buildReferralLink(referralCode.code));
      setCopied(true);
      toast.success('Referral link copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy the link. Please copy it manually.');
    }
  }

  async function onRedeem(values: RedeemValues) {
    try {
      const result = await redeemMutation.mutateAsync(values.code);
      toast.success(
        `Code redeemed! You've earned a ${result.reward.discountValue}% off coupon: ${result.reward.code}`,
      );
      reset();
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  }

  return (
    <div>
      <h1 className="mb-6 font-serif text-2xl">Refer a Friend</h1>

      <section className="mb-8 rounded-md border border-border bg-muted/30 p-6">
        <div className="mb-3 flex items-center gap-2">
          <Gift size={18} className="text-accent" />
          <h2 className="font-medium">Your personal referral link</h2>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">
          Share this link with friends. When they sign up and redeem it, you both receive a discount coupon.
        </p>

        {isCodeLoading || !referralCode ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 size={16} className="animate-spin" />
            Loading your code…
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              readOnly
              value={buildReferralLink(referralCode.code)}
              className="h-11 flex-1 rounded-md border border-border bg-background px-4 text-sm outline-none"
              onFocus={(event) => event.currentTarget.select()}
            />
            <button
              type="button"
              onClick={handleCopy}
              className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-accent px-6 text-sm font-medium text-accent-foreground transition hover:opacity-90"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Copied' : 'Copy link'}
            </button>
          </div>
        )}

        {referralCode && (
          <p className="mt-3 text-xs uppercase tracking-wide text-muted-foreground">
            Your code: <span className="font-mono font-medium">{referralCode.code}</span>
          </p>
        )}
      </section>

      <section className="mb-8 rounded-md border border-border p-6">
        <h2 className="mb-1 font-medium">Redeem a code</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Received a referral code from someone else? Enter it below to claim your discount.
        </p>
        <form onSubmit={handleSubmit(onRedeem)} className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="flex-1">
            <label htmlFor="referral-code" className="sr-only">
              Referral code
            </label>
            <input
              id="referral-code"
              placeholder="Enter referral code"
              className="h-11 w-full rounded-md border border-border bg-background px-4 text-sm uppercase tracking-wide outline-none focus:ring-2 focus:ring-accent"
              {...register('code')}
            />
            {errors.code && <p className="mt-1 text-xs text-red-600">{errors.code.message}</p>}
          </div>
          <button
            type="submit"
            disabled={isSubmitting || redeemMutation.isPending}
            className="h-11 shrink-0 rounded-md bg-primary px-8 text-sm font-medium uppercase tracking-wide text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
          >
            {isSubmitting || redeemMutation.isPending ? 'Redeeming…' : 'Redeem'}
          </button>
        </form>
      </section>

      <section>
        <h2 className="mb-4 font-medium">People you&apos;ve referred</h2>

        {isHistoryLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-muted-foreground" />
          </div>
        ) : history.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
            <Gift size={32} />
            <p>You haven&apos;t referred anyone yet. Share your link to get started.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 font-medium">Referred User</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={item._id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3">{item.referredUser?.name ?? item.referredUser?.email ?? '—'}</td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDate(item.createdAt)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={item.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {meta && meta.total > meta.limit && (
              <div className="mt-6 flex items-center justify-center gap-3 text-sm">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="rounded-md border border-border px-3 py-1.5 disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="text-muted-foreground">
                  Page {page} of {Math.ceil(meta.total / meta.limit)}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page >= Math.ceil(meta.total / meta.limit)}
                  className="rounded-md border border-border px-3 py-1.5 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
