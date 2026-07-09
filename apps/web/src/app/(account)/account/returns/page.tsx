'use client';

// Customer returns — request a return on a delivered order, then track the
// status of every return request placed. Client component (per-user data,
// no SEO value) — mirrors account/orders/page.tsx's page-shell styling.
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { Loader2, PackageX } from 'lucide-react';
import { ordersService } from '@/features/orders/services';
import { useMyReturns, useRequestReturn } from '@/features/returns/hooks';
import type { ReturnOrderRef } from '@/features/returns/types';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { FormDialog } from '@/components/shared/FormDialog';
import { SelectField, TextareaField } from '@/components/shared/FormField';
import { formatCurrency, formatDate } from '@/lib/utils';
import { toast } from '@/lib/toast';

const requestReturnSchema = z.object({
  orderId: z.string().trim().min(1, 'Please choose an order'),
  reason: z.string().trim().min(10, 'Please describe the issue in at least 10 characters').max(1000),
});
type RequestReturnValues = z.infer<typeof requestReturnSchema>;

function isPopulatedOrder(order: ReturnOrderRef | string): order is ReturnOrderRef {
  return typeof order === 'object';
}

export default function AccountReturnsPage() {
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Fetch a wider page of the customer's own orders (not paginated further
  // here — a dropdown of eligible orders, not a full order history) so the
  // return dialog can offer every delivered order, not just the first ten.
  const ordersQuery = useQuery({
    queryKey: ['orders', 'mine', 'eligible-for-return'],
    queryFn: () => ordersService.listMine(1, 50),
  });
  const deliveredOrders = (ordersQuery.data?.data ?? []).filter((order) => order.status === 'delivered');

  const returnsQuery = useMyReturns(page);
  const requestReturnMutation = useRequestReturn();

  const returns = returnsQuery.data?.data ?? [];
  const meta = returnsQuery.data?.meta;

  const orderOptions = deliveredOrders.map((order) => ({
    value: order._id,
    label: `${order.orderNumber} — ${formatCurrency(order.total)}`,
  }));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-2xl">Returns</h1>
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          disabled={ordersQuery.isLoading || deliveredOrders.length === 0}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          Request a Return
        </button>
      </div>

      {!ordersQuery.isLoading && deliveredOrders.length === 0 && (
        <p className="mb-6 text-sm text-muted-foreground">
          You don&apos;t have any delivered orders eligible for a return yet.
        </p>
      )}

      {returnsQuery.isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-muted-foreground" />
        </div>
      ) : returns.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
          <PackageX size={32} />
          <p>You haven&apos;t requested any returns yet.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50">
                <tr>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Reason</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Requested</th>
                </tr>
              </thead>
              <tbody>
                {returns.map((item) => (
                  <tr key={item._id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-medium">
                      {isPopulatedOrder(item.order) ? item.order.orderNumber : item.order}
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-muted-foreground" title={item.reason}>
                      {item.reason}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(item.createdAt)}</td>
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

      <FormDialog<RequestReturnValues>
        isOpen={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Request a Return"
        schema={requestReturnSchema}
        defaultValues={{ orderId: orderOptions[0]?.value ?? '', reason: '' }}
        submitLabel="Submit Request"
        onSubmit={async (values) => {
          await requestReturnMutation.mutateAsync(values);
          toast.success('Return request submitted.');
        }}
      >
        {({ register, formState: { errors } }) => (
          <>
            <SelectField
              label="Order"
              registration={register('orderId')}
              error={errors.orderId}
              options={orderOptions}
              placeholder="Select a delivered order"
            />
            <TextareaField
              label="Reason for return"
              registration={register('reason')}
              error={errors.reason}
              rows={4}
            />
          </>
        )}
      </FormDialog>
    </div>
  );
}
