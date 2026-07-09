'use client';

// Read-only hooks for the Dashboard/Analytics/Reports screens. These wrap
// aggregation endpoints (not CRUD resources), so they live outside the
// generic useAdminResource factory.
import { useQuery } from '@tanstack/react-query';
import { apiClient } from './axios';
import type { ApiResponse } from '@/types';

export interface DashboardData {
  kpis: {
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    pendingReviews: number;
    lowStockCount: number;
    revenueLast30Days: number;
    ordersLast30Days: number;
    newCustomersLast30Days: number;
  };
  ordersByStatus: Record<string, number>;
  recentOrders: {
    _id: string;
    orderNumber: string;
    total: number;
    status: string;
    createdAt: string;
    user?: { name: string; email: string };
  }[];
}

export interface SalesReportData {
  series: { _id: string; revenue: number; orders: number }[];
  topProducts: { variantId: string; sku: string; productName: string; quantitySold: number; revenue: number }[];
}

export function useDashboard() {
  return useQuery({
    queryKey: ['analytics', 'dashboard'],
    queryFn: () => apiClient.get<ApiResponse<DashboardData>>('/analytics/dashboard').then((r) => r.data.data),
  });
}

export function useSalesReport(days = 30) {
  return useQuery({
    queryKey: ['analytics', 'sales', days],
    queryFn: () =>
      apiClient
        .get<ApiResponse<SalesReportData>>('/analytics/reports/sales', { params: { days } })
        .then((r) => r.data.data),
  });
}

export function useInventoryReport() {
  return useQuery({
    queryKey: ['analytics', 'inventory-report'],
    queryFn: () =>
      apiClient
        .get<ApiResponse<{ lowStockCount: number }>>('/analytics/reports/inventory')
        .then((r) => r.data.data),
  });
}
