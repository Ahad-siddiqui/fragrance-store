// Link-based pagination for SSR listing pages (category/search) — crawlable
// and works with JS disabled, unlike the callback-driven admin Pagination.
import Link from 'next/link';
import { withParams } from '@/lib/search-params';

interface StorefrontPaginationProps {
  page: number;
  limit: number;
  total: number;
  searchParams: Record<string, string | undefined>;
  basePath: string;
}

export function StorefrontPagination({ page, limit, total, searchParams, basePath }: StorefrontPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  if (totalPages <= 1) return null;

  // Build from only the defined entries — passing undefined values straight
  // into `new URLSearchParams()` would stringify them as the literal text
  // "undefined" instead of omitting the key.
  const current = new URLSearchParams();
  Object.entries(searchParams).forEach(([key, value]) => {
    if (value !== undefined) current.set(key, value);
  });

  return (
    <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-2">
      <Link
        href={`${basePath}${withParams(current, { page: page > 2 ? page - 1 : undefined })}`}
        aria-disabled={page <= 1}
        className={`rounded-md border border-border px-4 py-2 text-sm ${page <= 1 ? 'pointer-events-none opacity-40' : 'hover:bg-muted'}`}
      >
        Previous
      </Link>
      <span className="px-3 text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </span>
      <Link
        href={`${basePath}${withParams(current, { page: page + 1 })}`}
        aria-disabled={page >= totalPages}
        className={`rounded-md border border-border px-4 py-2 text-sm ${page >= totalPages ? 'pointer-events-none opacity-40' : 'hover:bg-muted'}`}
      >
        Next
      </Link>
    </nav>
  );
}
