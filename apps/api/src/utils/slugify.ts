// Shared slug generation — used by every module with a human-readable,
// SEO-friendly URL (brands, categories, products, blog, cms pages).
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
