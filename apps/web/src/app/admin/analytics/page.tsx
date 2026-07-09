'use client';

import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { useSalesReport, type SalesReportData } from '@/lib/use-analytics';

type TopProduct = SalesReportData['topProducts'][number];

export default function AdminAnalyticsPage() {
  const [days, setDays] = useState(30);
  const { data, isLoading, isError } = useSalesReport(days);

  const columns: DataTableColumn<TopProduct>[] = [
    { header: 'Product', cell: (row) => row.productName },
    { header: 'SKU', cell: (row) => row.sku },
    { header: 'Units sold', cell: (row) => row.quantitySold },
    { header: 'Revenue', cell: (row) => `$${row.revenue.toFixed(2)}` },
  ];

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Sales trends and top-performing products"
        action={
          <select
            value={days}
            onChange={(event) => setDays(Number(event.target.value))}
            className="rounded-md border border-border bg-background px-3 py-2 text-sm"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        }
      />

      <div className="rounded-lg border border-border bg-background p-5">
        <h2 className="mb-4 text-sm font-semibold">Revenue over time</h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data?.series ?? []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#b08d57" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-sm font-semibold">Top products</h2>
        <DataTable
          columns={columns}
          data={data?.topProducts ?? []}
          isLoading={isLoading}
          isError={isError}
          getRowKey={(row) => row.variantId}
        />
      </div>
    </div>
  );
}
