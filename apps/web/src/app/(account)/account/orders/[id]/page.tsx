'use client';

// Order detail + tracking — client component (per-user data). Next.js 15
// passes `params` as a Promise even to Client Components, unwrapped here
// with React's `use()`.
import { use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { useMyOrder } from '@/features/orders/hooks';
import { OrderTracker } from '@/components/storefront/OrderTracker';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function AccountOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: order, isLoading } = useMyOrder(id);

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!order) {
    return <p className="py-16 text-center text-muted-foreground">We couldn&apos;t find that order.</p>;
  }

  return (
    <div>
      <Link href="/account/orders" className="text-sm text-muted-foreground underline">
        &larr; Back to orders
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-serif text-2xl">{order.orderNumber}</h1>
        <p className="text-sm text-muted-foreground">Placed {formatDate(order.createdAt)}</p>
      </div>

      <div className="mt-8 rounded-md border border-border p-6">
        <OrderTracker status={order.status} />
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_280px]">
        <ul className="divide-y divide-border">
          {order.items.map((item) => (
            <li key={item.variant._id} className="flex gap-4 py-4">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded bg-secondary">
                {item.variant.product?.images?.[0] && (
                  <Image src={item.variant.product.images[0]} alt={item.variant.product.name} fill sizes="64px" className="object-cover" />
                )}
              </div>
              <div className="flex-1">
                <Link href={`/products/${item.variant.product?.slug}`} className="font-medium hover:text-accent">
                  {item.variant.product?.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {item.variant.size} × {item.quantity}
                </p>
              </div>
              <span className="text-sm font-medium">{formatCurrency(item.priceAtPurchase * item.quantity)}</span>
            </li>
          ))}
        </ul>

        <aside className="h-fit space-y-4 rounded-md border border-border p-6 text-sm">
          <div className="flex justify-between font-medium">
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
          {order.shippingAddress && (
            <div>
              <p className="mb-1 font-medium">Shipping Address</p>
              <p className="text-muted-foreground">
                {order.shippingAddress.fullName}
                <br />
                {order.shippingAddress.line1}
                {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
                <br />
                {order.shippingAddress.city}
                {order.shippingAddress.state ? `, ${order.shippingAddress.state}` : ''} {order.shippingAddress.postalCode}
                <br />
                {order.shippingAddress.country}
                <br />
                {order.shippingAddress.phone}
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
