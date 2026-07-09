// catalog service — assembles storefront responses from catalogRepository.
// No writes happen anywhere in this module.
import { catalogRepository } from './catalog.repository';
import { AppError } from '../../utils/appError';
import type { CatalogProductsQuery } from './catalog.validation';

function buildTree(categories: { _id: unknown; name: string; slug: string; parent: unknown }[], parentId: string | null = null): unknown[] {
  return categories
    .filter((c) => String(c.parent ?? null) === String(parentId))
    .map((c) => ({
      id: String(c._id),
      name: c.name,
      slug: c.slug,
      children: buildTree(categories, String(c._id)),
    }));
}

export const catalogService = {
  async listProducts(query: CatalogProductsQuery) {
    const { items, total } = await catalogRepository.listProducts(query);
    return { items, meta: { page: query.page, limit: query.limit, total } };
  },

  async getProductBySlug(slug: string) {
    const result = await catalogRepository.findProductBySlug(slug);
    if (!result) throw new AppError('Product not found', 404, 'NOT_FOUND');

    const { product, variants, reviews, relatedProducts } = result;
    const ratingCount = reviews.length;
    const ratingAverage = ratingCount
      ? Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / ratingCount) * 10) / 10
      : 0;

    return {
      ...product.toObject(),
      variants,
      reviews,
      ratingAverage,
      ratingCount,
      relatedProducts,
    };
  },

  async categoryTree() {
    const categories = await catalogRepository.listActiveCategories();
    return buildTree(categories as never);
  },

  listBrands() {
    return catalogRepository.listActiveBrands();
  },

  async homepage() {
    const [banners, sliders, featuredProducts, categories] = await Promise.all([
      catalogRepository.listActiveBanners(),
      catalogRepository.listActiveSliders(),
      catalogRepository.featuredProducts(8),
      catalogRepository.listActiveCategories(),
    ]);
    return { banners, sliders, featuredProducts, categories: categories.slice(0, 8) };
  },

  async getCmsPage(slug: string) {
    const page = await catalogRepository.findPublishedCmsPage(slug);
    if (!page) throw new AppError('Page not found', 404, 'NOT_FOUND');
    return page;
  },

  async listBlogPosts(page: number, limit: number) {
    const { items, total } = await catalogRepository.listPublishedBlogPosts(page, limit);
    return { items, meta: { page, limit, total } };
  },

  async getBlogPostBySlug(slug: string) {
    const post = await catalogRepository.findPublishedBlogPostBySlug(slug);
    if (!post) throw new AppError('Post not found', 404, 'NOT_FOUND');
    return post;
  },

  async listFaqs() {
    const faqs = await catalogRepository.listActiveFaqs();
    const groups = new Map<string, { question: string; answer: string }[]>();
    for (const faq of faqs as { category?: string; question: string; answer: string }[]) {
      const key = faq.category?.trim() || 'General';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push({ question: faq.question, answer: faq.answer });
    }
    return Array.from(groups.entries()).map(([category, items]) => ({ category, items }));
  },
};
