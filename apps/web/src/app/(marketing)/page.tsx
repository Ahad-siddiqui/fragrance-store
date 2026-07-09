// Homepage — Server Component. Fetched directly from the API (not via
// TanStack Query) so the full page is server-rendered/cached for SEO; see
// lib/server-fetch.ts. Revalidates every 60s (ISR) so admin-managed
// banners/sliders/featured products go live without a redeploy.
import type { Metadata } from 'next';
import Link from 'next/link';
import { serverGet } from '@/lib/server-fetch';
import { siteConfig } from '@/config/site';
import { HeroSlider } from '@/components/storefront/HeroSlider';
import { StaticHero } from '@/components/storefront/StaticHero';
import { CategoryTiles } from '@/components/storefront/CategoryTiles';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { PromoBanner } from '@/components/storefront/PromoBanner';
import { Newsletter } from '@/components/storefront/Newsletter';
import type { HomepageData } from '@/features/products/types';

export const metadata: Metadata = {
  description: siteConfig.description,
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  const { data } = await serverGet<HomepageData>('/storefront/homepage', { revalidate: 60 });
  const { banners, sliders, featuredProducts, categories } = data;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: process.env.NEXT_PUBLIC_SITE_URL,
    sameAs: Object.values(siteConfig.social),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {sliders.length > 0 ? <HeroSlider slides={sliders} /> : <StaticHero />}

      <section className="container py-16">
        <h2 className="mb-8 text-center font-serif text-3xl">Shop by Category</h2>
        <CategoryTiles categories={categories.map((category) => ({ _id: category._id, name: category.name, slug: category.slug }))} />
      </section>

      {banners[0] && (
        <section className="container pb-16">
          <PromoBanner title={banners[0].title} imageUrl={banners[0].imageUrl} linkUrl={banners[0].linkUrl} />
        </section>
      )}

      <section className="container pb-16">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-serif text-3xl">New Arrivals</h2>
          <Link href="/category/all" className="text-sm uppercase tracking-wide text-accent underline underline-offset-4">
            View All
          </Link>
        </div>
        <ProductGrid products={featuredProducts} />
      </section>

      <section className="border-t border-border bg-secondary/40 py-16">
        <div className="container flex flex-col items-center text-center">
          <h2 className="font-serif text-3xl">Join the Maison Circle</h2>
          <p className="mt-3 max-w-md text-muted-foreground">
            Early access to new releases, considered gifting guides, and members-only offers.
          </p>
          <Newsletter className="mt-6" />
        </div>
      </section>
    </>
  );
}
