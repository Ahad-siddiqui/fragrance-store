'use client';

// Order history — client component (per-user data, no SEO value). Pagination
// via simple page state; page count comes from the API's meta envelope.
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Loader2, PackageOpen } from 'lucide-react';
import { useMyOrders } from '@/features/orders/hooks';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function AccountOrdersPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useMyOrders(page);
  const orders = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div>
      <h1 className="mb-6 font-serif text-2xl">Your Orders</h1>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-muted-foreground" />
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
          <PackageOpen size={32} />
          <p>You haven&apos;t placed any orders yet.</p>
          <Link href="/category/all" className="text-sm font-medium text-accent underline">
            Start Shopping
          </Link>
        </div>
      ) : (
        <>
          <ul className="space-y-4">
            {orders.map((order) => (
              <li key={order._id}>
                <Link
                  href={`/account/orders/${order._id}`}
                  className="flex items-center gap-4 rounded-md border border-border p-4 transition hover:border-primary"
                >
                  <div className="flex -space-x-3">
                    {order.items.slice(0, 3).map((item, index) => (
                      <div key={index} className="relative h-14 w-11 shrink-0 overflow-hidden rounded border-2 border-background bg-secondary">
                        {item.variant.product?.images?.[0] && (
                          <Image src={item.variant.product.images[0]} alt="" fill sizes="44px" className="object-cover" />
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{order.orderNumber}</p>
                    <p className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(order.total)}</p>
                    <StatusBadge status={order.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>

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
