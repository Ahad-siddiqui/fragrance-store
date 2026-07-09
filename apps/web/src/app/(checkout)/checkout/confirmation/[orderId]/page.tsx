'use client';

// Order confirmation — landed on directly after COD checkout, or via
// Stripe's return_url / a redirect-based gateway's callback. Always
// re-fetches the order rather than trusting query params, since payment
// status for redirect gateways is only authoritative once their webhook
// lands (see payments.service.ts).
import { use } from 'react';
import Link from 'next/link';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { RequireAuth } from '@/features/auth/components';
import { useMyOrder } from '@/features/orders/hooks';
import { formatCurrency, formatDate } from '@/lib/utils';

function Confirmation({ orderId }: { orderId: string }) {
  const { data: order, isLoading } = useMyOrder(orderId);

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!order) {
    return <p className="py-24 text-center text-muted-foreground">We couldn&apos;t find that order.</p>;
  }

  return (
    <div className="container max-w-2xl py-16 text-center">
      <CheckCircle2 size={48} className="mx-auto text-accent" />
      <h1 className="mt-4 font-serif text-3xl">Thank you for your order</h1>
      <p className="mt-2 text-muted-foreground">
        Order <span className="font-medium text-foreground">{order.orderNumber}</span> was placed on {formatDate(order.createdAt)}.
      </p>

      <div className="mt-8 rounded-md border border-border p-6 text-left">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Status</span>
          <span className="font-medium capitalize">{order.status}</span>
        </div>
        <div className="mt-2 flex justify-between text-sm">
          <span className="text-muted-foreground">Total</span>
          <span className="font-medium">{formatCurrency(order.total)}</span>
        </div>
      </div>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href={`/account/orders/${order._id}`}
          className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium uppercase tracking-wide text-primary-foreground hover:opacity-90"
        >
          View Order
        </Link>
        <Link
          href="/category/all"
          className="inline-flex h-11 items-center justify-center rounded-md border border-border px-6 text-sm font-medium uppercase tracking-wide hover:bg-muted"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = use(params);
  return (
    <RequireAuth>
      <Confirmation orderId={orderId} />
    </RequireAuth>
  );
}
