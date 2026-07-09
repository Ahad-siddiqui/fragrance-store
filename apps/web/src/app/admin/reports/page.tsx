'use client';

import Link from 'next/link';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { useInventoryReport } from '@/lib/use-analytics';

export default function AdminReportsPage() {
  const { data, isLoading } = useInventoryReport();

  return (
    <div>
      <PageHeader title="Reports" description="Operational reports across the store" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          label="Low stock items"
          value={isLoading ? '—' : data?.lowStockCount ?? 0}
          hint="Threshold: 10 units — see Inventory for detail"
        />
        <div className="rounded-lg border border-border bg-background p-5">
          <p className="text-sm text-muted-foreground">Sales report</p>
          <Link
            href="/admin/analytics"
            className="mt-2 inline-block text-sm font-medium underline underline-offset-4"
          >
            View sales analytics →
          </Link>
        </div>
      </div>
    </div>
  );
}
