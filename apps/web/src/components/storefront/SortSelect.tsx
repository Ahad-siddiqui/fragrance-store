'use client';

// Sort dropdown — a tiny client island; the page itself stays a Server
// Component and re-renders from the URL when this pushes a new query string.
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { withParams } from '@/lib/search-params';

const OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
];

export function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <select
      value={searchParams.get('sort') ?? 'newest'}
      onChange={(event) => router.push(`${pathname}${withParams(searchParams, { sort: event.target.value })}`)}
      aria-label="Sort products"
      className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-accent"
    >
      {OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          Sort: {option.label}
        </option>
      ))}
    </select>
  );
}
