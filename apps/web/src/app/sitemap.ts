// Dynamic sitemap — static routes plus every active product, category, and
// published blog post, fetched directly from the public storefront API.
// Revalidates hourly via Next's data cache (see serverGet).
import type { MetadataRoute } from 'next';
import { serverGet } from '@/lib/server-fetch';
import { flattenCategories } from '@/features/products/utils';
import type { CategoryNode, ProductSummary } from '@/features/products/types';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
const PRODUCT_PAGE_LIMIT = 48;
const MAX_PRODUCT_PAGES = 10;

async function fetchAllProducts(): Promise<ProductSummary[]> {
  const products: ProductSummary[] = [];
  for (let page = 1; page <= MAX_PRODUCT_PAGES; page += 1) {
    // eslint-disable-next-line no-await-in-loop
    const { data, meta } = await serverGet<ProductSummary[]>('/storefront/products', {
      params: { page, limit: PRODUCT_PAGE_LIMIT },
      revalidate: 3600,
    });
    products.push(...data);
    if (!meta || page * PRODUCT_PAGE_LIMIT >= meta.total) break;
  }
  return products;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: 'daily', priority: 1 },
    { url: `${siteUrl}/category/all`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/blog`, changeFrequency: 'weekly', priority: 0.5 },
    { url: `${siteUrl}/faqs`, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${siteUrl}/contact`, changeFrequency: 'monthly', priority: 0.3 },
  ];

  const [products, categoryTree] = await Promise.all([
    fetchAllProducts().catch(() => []),
    serverGet<CategoryNode[]>('/storefront/categories', { revalidate: 3600 })
      .then((res) => res.data)
      .catch(() => []),
  ]);

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${siteUrl}/products/${product.slug}`,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = flattenCategories(categoryTree).map((category) => ({
    url: `${siteUrl}/category/${category.slug}`,
    changeFrequency: 'daily',
    priority: 0.6,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
