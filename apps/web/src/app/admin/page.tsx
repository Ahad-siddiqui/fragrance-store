'use client';

// Admin dashboard — KPI overview.
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { useDashboard } from '@/lib/use-analytics';

export default function AdminDashboardPage() {
  const { data, isLoading } = useDashboard();
  const kpis = data?.kpis;

  return (
    <div>
      <PageHeader title="Dashboard" description="Store performance at a glance" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Revenue (30d)"
          value={isLoading ? '—' : `$${(kpis?.revenueLast30Days ?? 0).toFixed(2)}`}
        />
        <StatCard label="Orders (30d)" value={isLoading ? '—' : kpis?.ordersLast30Days ?? 0} />
        <StatCard label="New customers (30d)" value={isLoading ? '—' : kpis?.newCustomersLast30Days ?? 0} />
        <StatCard label="Low stock items" value={isLoading ? '—' : kpis?.lowStockCount ?? 0} />
        <StatCard label="Total orders" value={isLoading ? '—' : kpis?.totalOrders ?? 0} />
        <StatCard label="Total customers" value={isLoading ? '—' : kpis?.totalCustomers ?? 0} />
        <StatCard label="Total products" value={isLoading ? '—' : kpis?.totalProducts ?? 0} />
        <StatCard label="Pending reviews" value={isLoading ? '—' : kpis?.pendingReviews ?? 0} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-border bg-background p-5 lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold">Recent orders</h2>
          <div className="space-y-3">
            {data?.recentOrders?.length ? (
              data.recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="flex items-center justify-between border-b border-border pb-3 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium">{order.orderNumber}</p>
                    <p className="text-xs text-muted-foreground">{order.user?.name ?? 'Guest'}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">${order.total.toFixed(2)}</span>
                    <StatusBadge status={order.status} />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No orders yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-background p-5">
          <h2 className="mb-4 text-sm font-semibold">Orders by status</h2>
          <div className="space-y-2">
            {data?.ordersByStatus &&
              Object.entries(data.ordersByStatus).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between text-sm">
                  <StatusBadge status={status} />
                  <span className="font-medium">{count}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
