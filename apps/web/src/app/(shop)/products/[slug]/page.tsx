// Product detail page — Server Component, SSR/ISR for SEO. Emits a full
// JSON-LD Product schema (price, availability, aggregateRating) so search
// engines can render rich results.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { serverGet } from '@/lib/server-fetch';
import { siteConfig } from '@/config/site';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { ProductGallery } from '@/components/storefront/ProductGallery';
import { ProductPurchasePanel } from '@/components/storefront/ProductPurchasePanel';
import { RatingStars } from '@/components/storefront/RatingStars';
import { ReviewsList } from '@/components/storefront/ReviewsList';
import { WriteReviewForm } from '@/components/storefront/WriteReviewForm';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import type { ProductDetail } from '@/features/products/types';

interface ProductPageProps {
  // Next.js 15: `params` is a Promise in Server Components and must be awaited.
  params: Promise<{ slug: string }>;
}

async function getProduct(slug: string): Promise<ProductDetail | null> {
  try {
    const { data } = await serverGet<ProductDetail>(`/storefront/products/${slug}`, { revalidate: 60 });
    return data;
  } catch (error) {
    if (error instanceof Error && (error as Error & { status?: number }).status === 404) return null;
    throw error;
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};

  const description = product.description?.slice(0, 155) || `Shop ${product.name} by ${product.brand.name} at ${siteConfig.name}.`;

  return {
    title: `${product.name} by ${product.brand.name}`,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      images: product.images?.[0] ? [{ url: product.images[0] }] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const minPrice = Math.min(...product.variants.map((v) => v.price));
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images,
    description: product.description,
    brand: { '@type': 'Brand', name: product.brand.name },
    ...(product.ratingCount > 0 && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.ratingAverage,
        reviewCount: product.ratingCount,
      },
    }),
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'USD',
      lowPrice: minPrice,
      availability: product.variants.some((v) => v.status === 'active')
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className="container py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Breadcrumbs
        items={[
          { label: product.category.name, href: `/category/${product.category.slug}` },
          { label: product.name },
        ]}
      />

      <div className="grid gap-10 md:grid-cols-2">
        <ProductGallery images={product.images} name={product.name} />

        <div>
          <p className="text-sm uppercase tracking-wide text-muted-foreground">{product.brand.name}</p>
          <h1 className="mt-1 font-serif text-3xl">{product.name}</h1>
          <div className="mt-2">
            <RatingStars rating={product.ratingAverage} count={product.ratingCount} />
          </div>

          <div className="mt-6">
            <ProductPurchasePanel productId={product._id} variants={product.variants} />
          </div>

          {product.description && (
            <div className="mt-8 border-t border-border pt-6">
              <h2 className="mb-2 text-sm font-medium uppercase tracking-wide">About this fragrance</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">{product.description}</p>
            </div>
          )}
        </div>
      </div>

      <section className="mt-16 grid gap-8 border-t border-border pt-10 md:grid-cols-[1fr_320px]">
        <div>
          <h2 className="mb-6 font-serif text-2xl">Reviews ({product.ratingCount})</h2>
          <ReviewsList reviews={product.reviews} />
        </div>
        <WriteReviewForm productId={product._id} productSlug={product.slug} />
      </section>

      {product.relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-border pt-10">
          <h2 className="mb-6 font-serif text-2xl">You May Also Like</h2>
          <ProductGrid products={product.relatedProducts} />
        </section>
      )}
    </div>
  );
}
