// Search results page — Server Component, same URL-driven filter/sort/
// pagination pattern as the category page. `q` is the search term.
import type { Metadata } from 'next';
import { serverGet } from '@/lib/server-fetch';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { StorefrontPagination } from '@/components/storefront/StorefrontPagination';
import { SortSelect } from '@/components/storefront/SortSelect';
import { FilterSidebar, FilterToggleButton } from '@/components/storefront/FilterSidebar';
import type { ProductSummary, ProductsQuery } from '@/features/products/types';

interface SearchPageProps {
  // Next.js 15: searchParams is a Promise in Server Components.
  searchParams: Promise<Record<string, string | undefined>>;
}

const PAGE_SIZE = 12;

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const { q = '' } = await searchParams;
  return {
    title: q ? `Search results for "${q}"` : 'Search',
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const resolvedSearchParams = await searchParams;
  const q = resolvedSearchParams.q ?? '';

  const query: ProductsQuery = {
    page: Number(resolvedSearchParams.page ?? 1),
    limit: PAGE_SIZE,
    search: q || undefined,
    brand: resolvedSearchParams.brand,
    minPrice: resolvedSearchParams.minPrice ? Number(resolvedSearchParams.minPrice) : undefined,
    maxPrice: resolvedSearchParams.maxPrice ? Number(resolvedSearchParams.maxPrice) : undefined,
    sort: (resolvedSearchParams.sort as ProductsQuery['sort']) ?? 'newest',
  };

  const { data: products, meta } = q
    ? await serverGet<ProductSummary[]>('/storefront/products', {
        params: query as Record<string, string | number | undefined>,
        revalidate: 0,
      })
    : { data: [] as ProductSummary[], meta: undefined };

  return (
    <div className="container py-8">
      <Breadcrumbs items={[{ label: 'Search' }]} />
      <h1 className="mb-6 font-serif text-3xl">{q ? `Results for "${q}"` : 'Search'}</h1>

      {!q ? (
        <p className="py-16 text-center text-muted-foreground">Enter a search term to find fragrances and brands.</p>
      ) : (
        <div className="flex gap-8">
          <FilterSidebar />
          <div className="flex-1">
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{meta?.total ?? 0} results</p>
              <div className="flex items-center gap-2">
                <FilterToggleButton />
                <SortSelect />
              </div>
            </div>

            <ProductGrid products={products} emptyMessage={`No results for "${q}".`} />

            {meta && (
              <StorefrontPagination page={meta.page} limit={meta.limit} total={meta.total} searchParams={resolvedSearchParams} basePath="/search" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
