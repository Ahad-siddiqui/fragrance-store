'use client';

// Referrals — read-only admin trail viewer of who referred whom. No
// mutations here: referrals are only ever created via the customer-facing
// redeem flow, never from the admin side. Mirrors audit-logs/page.tsx.
import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { createAdminResourceHooks } from '@/lib/use-admin-resource';
import { formatDate } from '@/lib/utils';
import type { AdminReferralItem } from '@/features/referrals/types';

const { useList } = createAdminResourceHooks<AdminReferralItem>('referrals', '/referrals');

export default function AdminReferralsPage() {
  const [page, setPage] = useState(1);

  const limit = 20;
  const list = useList({ page, limit });

  const referrals = list.data?.data ?? [];
  const meta = list.data?.meta ?? { page: 1, limit, total: 0 };

  const columns: DataTableColumn<AdminReferralItem>[] = [
    {
      header: 'Referrer',
      cell: (row) => (
        <div>
          <div className="font-medium">{row.referrer?.name ?? 'Unknown'}</div>
          <div className="text-xs text-muted-foreground">{row.referrer?.email}</div>
        </div>
      ),
    },
    {
      header: 'Referred User',
      cell: (row) =>
        row.referredUser ? (
          <div>
            <div className="font-medium">{row.referredUser.name}</div>
            <div className="text-xs text-muted-foreground">{row.referredUser.email}</div>
          </div>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    { header: 'Date', cell: (row) => <span className="text-muted-foreground">{formatDate(row.createdAt)}</span> },
  ];

  return (
    <div>
      <PageHeader title="Referrals" description="Every successful customer referral and its reward status" />

      <DataTable
        columns={columns}
        data={referrals}
        isLoading={list.isLoading}
        isError={list.isError}
        getRowKey={(row) => row._id}
        emptyMessage="No referrals yet."
      />
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={setPage} />
    </div>
  );
}
