'use client';

// Loyalty program — points balance + transaction history. Client component
// (per-user data, no SEO value), mirroring account/orders/page.tsx's shell
// styling and pagination pattern.
import { useState } from 'react';
import Link from 'next/link';
import { Loader2, Gift } from 'lucide-react';
import { useMyLoyaltyBalance, useMyLoyaltyHistory } from '@/features/loyalty/hooks';
import { cn, formatDate } from '@/lib/utils';
import type { LoyaltyTransactionType } from '@/features/loyalty/types';

const TYPE_STYLES: Record<LoyaltyTransactionType, string> = {
  earned: 'bg-green-100 text-green-800',
  redeemed: 'bg-blue-100 text-blue-800',
  expired: 'bg-red-100 text-red-800',
};

export default function AccountLoyaltyPage() {
  const [page, setPage] = useState(1);
  const { data: balanceData, isLoading: isBalanceLoading } = useMyLoyaltyBalance();
  const { data: historyData, isLoading: isHistoryLoading } = useMyLoyaltyHistory(page);

  const transactions = historyData?.data ?? [];
  const meta = historyData?.meta;

  return (
    <div>
      <h1 className="mb-6 font-serif text-2xl">Maison Loyalty</h1>

      <div className="mb-10 rounded-lg border border-border bg-secondary/40 p-8 text-center">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Points available</p>
        {isBalanceLoading ? (
          <div className="mt-3 flex justify-center">
            <Loader2 className="animate-spin text-muted-foreground" />
          </div>
        ) : (
          <p className="mt-2 font-serif text-5xl text-foreground">{balanceData?.balance ?? 0}</p>
        )}
        <p className="mt-3 text-sm text-muted-foreground">
          Earn 1 point for every $1 spent on delivered orders.
        </p>
      </div>

      <h2 className="mb-4 font-serif text-lg">Points History</h2>

      {isHistoryLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-muted-foreground" />
        </div>
      ) : transactions.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
          <Gift size={32} />
          <p>No loyalty activity yet. Points appear here once an order is delivered.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Points</th>
                  <th className="px-4 py-3 font-medium">Order</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((txn) => (
                  <tr key={txn._id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(txn.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
                          TYPE_STYLES[txn.type],
                        )}
                      >
                        {txn.type}
                      </span>
                    </td>
                    <td className={cn('px-4 py-3 font-medium', txn.points >= 0 ? 'text-green-700' : 'text-red-700')}>
                      {txn.points >= 0 ? `+${txn.points}` : txn.points}
                    </td>
                    <td className="px-4 py-3">
                      {txn.order ? (
                        <Link
                          href={`/account/orders/${txn.order}`}
                          className="text-accent underline underline-offset-4"
                        >
                          View order
                        </Link>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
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
    </div>
  );
}
