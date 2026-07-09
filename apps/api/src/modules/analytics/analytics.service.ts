// analytics service — aggregation pipelines powering the admin Dashboard,
// Analytics, and Reports screens. All three screens read from the same
// repository so the numbers are always consistent with each other.
import { analyticsRepository } from './analytics.repository';
import type { DateRangeQuery } from './analytics.validation';

function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

export const analyticsService = {
  async dashboard() {
    const since30 = daysAgo(30);
    const [
      totalOrders,
      totalCustomers,
      totalProducts,
      pendingReviews,
      lowStockCount,
      revenue30d,
      newCustomers30d,
      ordersByStatusRows,
      recentOrders,
    ] = await Promise.all([
      analyticsRepository.countOrders(),
      analyticsRepository.countCustomers(),
      analyticsRepository.countProducts(),
      analyticsRepository.countPendingReviews(),
      analyticsRepository.countLowStock(10),
      analyticsRepository.revenueSince(since30),
      analyticsRepository.newCustomersSince(since30),
      analyticsRepository.ordersByStatus(),
      analyticsRepository.recentOrders(5),
    ]);

    const ordersByStatus = (ordersByStatusRows as { _id: string; count: number }[]).reduce<Record<string, number>>(
      (acc, row) => {
        acc[row._id] = row.count;
        return acc;
      },
      {},
    );

    return {
      kpis: {
        totalOrders,
        totalCustomers,
        totalProducts,
        pendingReviews,
        lowStockCount,
        revenueLast30Days: (revenue30d[0] as { total?: number } | undefined)?.total ?? 0,
        ordersLast30Days: (revenue30d[0] as { count?: number } | undefined)?.count ?? 0,
        newCustomersLast30Days: newCustomers30d,
      },
      ordersByStatus,
      recentOrders,
    };
  },

  async salesReport(query: DateRangeQuery) {
    const since = query.from ?? daysAgo(query.days);
    const [series, topProducts] = await Promise.all([
      analyticsRepository.salesOverTime(since),
      analyticsRepository.topProducts(since, 10),
    ]);
    return { series, topProducts };
  },

  async inventoryReport() {
    const lowStockCount = await analyticsRepository.countLowStock(10);
    return { lowStockCount };
  },
};
