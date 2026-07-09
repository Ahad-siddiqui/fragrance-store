'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { getApiError } from '@/lib/api-error';
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';

type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

interface OrderItem {
  variant: {
    _id: string;
    sku: string;
    product?: { name: string; slug: string };
  };
  quantity: number;
  priceAtPurchase: number;
}

interface Address {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
}

interface OrderDetail {
  _id: string;
  orderNumber: string;
  user?: { name: string; email: string };
  items: OrderItem[];
  shippingAddress?: Address;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export default function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const queryClient = useQueryClient();
  const [error, setError] = useState('');

  const order = useQuery({
    queryKey: ['orders', 'detail', id],
    queryFn: () => apiClient.get<ApiResponse<OrderDetail>>(`/orders/${id}`).then((r) => r.data.data),
  });

  const updateStatus = useMutation({
    mutationFn: (status: OrderStatus) =>
      apiClient.patch<ApiResponse<OrderDetail>>(`/orders/${id}/status`, { status }).then((r) => r.data.data),
    onSuccess: () => {
      setError('');
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', id] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
    },
    onError: (err) => setError(getApiError(err).message),
  });

  if (order.isLoading) return <p className="text-sm text-muted-foreground">Loading order…</p>;
  if (order.isError || !order.data) return <p className="text-sm text-red-600">Order not found.</p>;

  const data = order.data;
  const nextStatuses = VALID_TRANSITIONS[data.status] ?? [];

  return (
    <div>
      <PageHeader title={`Order ${data.orderNumber}`} description={new Date(data.createdAt).toLocaleString()} />

      <Link href="/admin/orders" className="mb-4 inline-block text-sm text-muted-foreground underline underline-offset-4">
        ← Back to orders
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-border bg-background p-5 lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold">Items</h2>
          <div className="space-y-3">
            {data.items.map((item) => (
              <div
                key={item.variant._id}
                className="flex items-center justify-between border-b border-border pb-3 last:border-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-medium">{item.variant.product?.name ?? 'Unknown product'}</p>
                  <p className="text-xs text-muted-foreground">
                    SKU {item.variant.sku} · Qty {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-medium">${(item.priceAtPurchase * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end border-t border-border pt-4 text-sm font-semibold">
            Total: ${data.total.toFixed(2)}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-lg border border-border bg-background p-5">
            <h2 className="mb-3 text-sm font-semibold">Status</h2>
            <StatusBadge status={data.status} />
            {nextStatuses.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {nextStatuses.map((next) => (
                  <button
                    key={next}
                    type="button"
                    disabled={updateStatus.isPending}
                    onClick={() => updateStatus.mutate(next)}
                    className="rounded-md border border-border px-3 py-1.5 text-xs font-medium capitalize hover:bg-muted disabled:opacity-60"
                  >
                    Mark {next}
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">This order has no further status transitions.</p>
            )}
            {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
          </div>

          <div className="rounded-lg border border-border bg-background p-5">
            <h2 className="mb-3 text-sm font-semibold">Customer</h2>
            <p className="text-sm">{data.user?.name ?? 'Guest'}</p>
            <p className="text-xs text-muted-foreground">{data.user?.email}</p>
          </div>

          {data.shippingAddress && (
            <div className="rounded-lg border border-border bg-background p-5">
              <h2 className="mb-3 text-sm font-semibold">Shipping address</h2>
              <p className="text-sm">{data.shippingAddress.line1}</p>
              {data.shippingAddress.line2 && <p className="text-sm">{data.shippingAddress.line2}</p>}
              <p className="text-sm">
                {data.shippingAddress.city}
                {data.shippingAddress.state ? `, ${data.shippingAddress.state}` : ''} {data.shippingAddress.postalCode}
              </p>
              <p className="text-sm">{data.shippingAddress.country}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
