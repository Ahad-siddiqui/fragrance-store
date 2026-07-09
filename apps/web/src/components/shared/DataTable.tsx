'use client';

// Generic admin table: columns are declarative render functions, so any
// resource shape can be displayed without a bespoke <table> per page.
// Handles its own loading skeleton, error state, and empty state.
import type { ReactNode } from 'react';

export interface DataTableColumn<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  isLoading?: boolean;
  isError?: boolean;
  emptyMessage?: string;
  getRowKey: (row: T) => string;
}

export function DataTable<T>({
  columns,
  data,
  isLoading,
  isError,
  emptyMessage = 'No records found.',
  getRowKey,
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-border bg-muted/50">
          <tr>
            {columns.map((col) => (
              <th key={col.header} className={`px-4 py-3 font-medium ${col.className ?? ''}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isLoading &&
            Array.from({ length: 5 }).map((_, index) => (
              // eslint-disable-next-line react/no-array-index-key
              <tr key={`skeleton-${index}`} className="border-b border-border last:border-0">
                {columns.map((col) => (
                  <td key={col.header} className="px-4 py-3">
                    <div className="h-4 w-full max-w-[160px] animate-pulse rounded bg-muted" />
                  </td>
                ))}
              </tr>
            ))}

          {!isLoading && isError && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-red-600">
                Something went wrong loading this data.
              </td>
            </tr>
          )}

          {!isLoading && !isError && data.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-muted-foreground">
                {emptyMessage}
              </td>
            </tr>
          )}

          {!isLoading &&
            !isError &&
            data.map((row) => (
              <tr key={getRowKey(row)} className="border-b border-border last:border-0 hover:bg-muted/30">
                {columns.map((col) => (
                  <td key={col.header} className={`px-4 py-3 ${col.className ?? ''}`}>
                    {col.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
