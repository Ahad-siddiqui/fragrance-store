'use client';

// Customer dashboard — account landing page. Greeting, quick stats, and a
// preview of the most recent orders, with links into the fuller sections.
import Link from 'next/link';
import { Package, Heart, MapPin } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useMyOrders } from '@/features/orders/hooks';
import { useWishlist } from '@/features/wishlist/hooks';
import { useAddresses } from '@/features/addresses/hooks';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function AccountDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const { data: orders } = useMyOrders(1);
  const { data: wishlist } = useWishlist();
  const { data: addresses } = useAddresses();

  return (
    <div>
      <h1 className="font-serif text-2xl">Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}</h1>
      <p className="mt-1 text-sm text-muted-foreground">Manage your orders, wishlist, and account details.</p>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link href="/account/orders" className="flex items-center gap-4 rounded-md border border-border p-5 hover:border-primary">
          <Package className="text-accent" />
          <div>
            <p className="text-2xl font-medium">{orders?.meta?.total ?? 0}</p>
            <p className="text-sm text-muted-foreground">Orders</p>
          </div>
        </Link>
        <Link href="/account/wishlist" className="flex items-center gap-4 rounded-md border border-border p-5 hover:border-primary">
          <Heart className="text-accent" />
          <div>
            <p className="text-2xl font-medium">{wishlist?.productIds.length ?? 0}</p>
            <p className="text-sm text-muted-foreground">Wishlist Items</p>
          </div>
        </Link>
        <Link href="/account/addresses" className="flex items-center gap-4 rounded-md border border-border p-5 hover:border-primary">
          <MapPin className="text-accent" />
          <div>
            <p className="text-2xl font-medium">{addresses?.length ?? 0}</p>
            <p className="text-sm text-muted-foreground">Saved Addresses</p>
          </div>
        </Link>
      </div>

      <div className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-xl">Recent Orders</h2>
          <Link href="/account/orders" className="text-sm text-accent underline">
            View all
          </Link>
        </div>

        {!orders?.data.length ? (
          <p className="text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-border rounded-md border border-border">
            {orders.data.slice(0, 5).map((order) => (
              <li key={order._id}>
                <Link href={`/account/orders/${order._id}`} className="flex items-center justify-between gap-4 p-4 hover:bg-muted">
                  <div>
                    <p className="font-medium">{order.orderNumber}</p>
                    <p className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium">{formatCurrency(order.total)}</span>
                    <StatusBadge status={order.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
