// Dynamic robots.txt — blocks account/checkout/admin routes from crawling
// (private, per-user surfaces) and the search results page (thin/duplicate
// content already covered by category pages), then points crawlers at the
// dynamic sitemap.
import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/account', '/checkout', '/search'] }],
    sitemap: `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/sitemap.xml`,
  };
}
