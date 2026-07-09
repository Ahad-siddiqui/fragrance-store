// Category listing page — Server Component. Filters/sort/pagination all
// live in the URL (searchParams), so the entire listing is SSR'd/shareable
// and crawlable; FilterSidebar/SortSelect only push new URLs, they don't
// hold the result set in client state.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { serverGet } from '@/lib/server-fetch';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { StorefrontPagination } from '@/components/storefront/StorefrontPagination';
import { SortSelect } from '@/components/storefront/SortSelect';
import { FilterSidebar, FilterToggleButton } from '@/components/storefront/FilterSidebar';
import { flattenCategories } from '@/features/products/utils';
import type { CategoryNode, ProductSummary, ProductsQuery } from '@/features/products/types';

interface CategoryPageProps {
  // Next.js 15: both params and searchParams are Promises in Server Components.
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}

const PAGE_SIZE = 12;

async function resolveCategory(slug: string) {
  if (slug === 'all') return { id: undefined, name: 'All Fragrances' };
  const { data: tree } = await serverGet<CategoryNode[]>('/storefront/categories', { revalidate: 300 });
  const match = flattenCategories(tree).find((category) => category.slug === slug);
  return match ? { id: match.id, name: match.name } : null;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await resolveCategory(slug);
  if (!category) return {};
  return {
    title: category.name,
    description: `Shop ${category.name} at Maison — luxury fragrances, curated.`,
    alternates: { canonical: `/category/${slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const category = await resolveCategory(slug);
  if (!category) notFound();

  const query: ProductsQuery = {
    page: Number(resolvedSearchParams.page ?? 1),
    limit: PAGE_SIZE,
    category: category.id,
    brand: resolvedSearchParams.brand,
    minPrice: resolvedSearchParams.minPrice ? Number(resolvedSearchParams.minPrice) : undefined,
    maxPrice: resolvedSearchParams.maxPrice ? Number(resolvedSearchParams.maxPrice) : undefined,
    sort: (resolvedSearchParams.sort as ProductsQuery['sort']) ?? 'newest',
  };

  const { data: products, meta } = await serverGet<ProductSummary[]>('/storefront/products', {
    params: query as Record<string, string | number | undefined>,
    revalidate: 30,
  });

  return (
    <div className="container py-8">
      <Breadcrumbs items={[{ label: 'Shop', href: '/category/all' }, { label: category.name }]} />
      <h1 className="mb-6 font-serif text-3xl">{category.name}</h1>

      <div className="flex gap-8">
        <FilterSidebar />
        <div className="flex-1">
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{meta?.total ?? 0} products</p>
            <div className="flex items-center gap-2">
              <FilterToggleButton />
              <SortSelect />
            </div>
          </div>

          <ProductGrid products={products} emptyMessage="No products match your filters yet." />

          {meta && (
            <StorefrontPagination
              page={meta.page}
              limit={meta.limit}
              total={meta.total}
              searchParams={resolvedSearchParams}
              basePath={`/category/${slug}`}
            />
          )}
        </div>
      </div>
    </div>
  );
}
