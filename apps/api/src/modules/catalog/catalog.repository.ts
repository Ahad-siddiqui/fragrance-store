// catalog repository — read-only, public-safe Mongoose queries for the
// storefront. Every query here is hard-scoped to "active"/"published" so a
// draft product or unmoderated review can never leak to the public API.
import { Types } from 'mongoose';
import {
  Product,
  Category,
  Brand,
  ProductVariant,
  Review,
  Banner,
  Slider,
  CmsPage,
  BlogPost,
  Faq,
} from '../../models';
import type { CatalogProductsQuery } from './catalog.validation';

const SORT_STAGE: Record<CatalogProductsQuery['sort'], Record<string, 1 | -1>> = {
  newest: { createdAt: -1 },
  'price-asc': { minPrice: 1 },
  'price-desc': { minPrice: -1 },
  'name-asc': { name: 1 },
};

export const catalogRepository = {
  async listProducts(query: CatalogProductsQuery) {
    const match: Record<string, unknown> = { status: 'active' };
    if (query.category) match.category = new Types.ObjectId(query.category);
    if (query.brand) match.brand = new Types.ObjectId(query.brand);
    if (query.search) {
      match.$text = { $search: query.search };
    }

    const pipeline: Record<string, unknown>[] = [
      { $match: match },
      {
        $lookup: {
          from: 'productvariants',
          let: { productId: '$_id' },
          pipeline: [{ $match: { $expr: { $eq: ['$product', '$$productId'] }, status: 'active' } }],
          as: 'variants',
        },
      },
      { $match: { 'variants.0': { $exists: true } } },
      {
        $addFields: {
          minPrice: { $min: '$variants.price' },
          maxPrice: { $max: '$variants.price' },
        },
      },
    ];

    // A price filter matches a product the moment ANY of its variants falls
    // in range — checking the product's overall min/max instead would
    // wrongly exclude, e.g., a product with an $80 and a $200 variant from
    // a $100–$150 filter, or wrongly include it if it only checked the
    // extremes rather than actual variant prices.
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      const variantPriceConditions: Record<string, unknown>[] = [];
      if (query.minPrice !== undefined) variantPriceConditions.push({ $gte: ['$$variant.price', query.minPrice] });
      if (query.maxPrice !== undefined) variantPriceConditions.push({ $lte: ['$$variant.price', query.maxPrice] });

      pipeline.push({
        $match: {
          $expr: {
            $gt: [
              {
                $size: {
                  $filter: {
                    input: '$variants',
                    as: 'variant',
                    cond: { $and: variantPriceConditions },
                  },
                },
              },
              0,
            ],
          },
        },
      });
    }

    pipeline.push(
      { $lookup: { from: 'brands', localField: 'brand', foreignField: '_id', as: 'brand' } },
      { $unwind: '$brand' },
      { $lookup: { from: 'categories', localField: 'category', foreignField: '_id', as: 'category' } },
      { $unwind: '$category' },
      {
        $project: {
          name: 1,
          slug: 1,
          images: 1,
          minPrice: 1,
          maxPrice: 1,
          createdAt: 1,
          'brand._id': 1,
          'brand.name': 1,
          'brand.slug': 1,
          'category._id': 1,
          'category.name': 1,
          'category.slug': 1,
        },
      },
    );

    const countPipeline = [...pipeline, { $count: 'total' }];
    const dataPipeline = [
      ...pipeline,
      { $sort: SORT_STAGE[query.sort] },
      { $skip: (query.page - 1) * query.limit },
      { $limit: query.limit },
    ];

    const [items, countResult] = await Promise.all([
      Product.aggregate(dataPipeline),
      Product.aggregate(countPipeline),
    ]);

    return { items, total: countResult[0]?.total ?? 0 };
  },

  async findProductBySlug(slug: string) {
    const product = await Product.findOne({ slug, status: 'active' })
      .populate('brand', 'name slug')
      .populate('category', 'name slug');
    if (!product) return null;

    const [variants, reviews, relatedProductDocs] = await Promise.all([
      ProductVariant.find({ product: product._id, status: 'active' }).sort('price'),
      Review.find({ product: product._id, status: 'approved' })
        .populate('user', 'name')
        .sort('-createdAt')
        .limit(20),
      Product.find({ category: product.category, status: 'active', _id: { $ne: product._id } })
        .select('name slug images brand')
        .populate('brand', 'name slug')
        .limit(4),
    ]);

    // Related products carry pricing too (not just name/slug/images) so the
    // storefront can render them with the same ProductCard as every other
    // listing, instead of a special-cased "no price" card.
    const relatedIds = relatedProductDocs.map((doc) => doc._id);
    const relatedPrices = await ProductVariant.aggregate([
      { $match: { product: { $in: relatedIds }, status: 'active' } },
      { $group: { _id: '$product', minPrice: { $min: '$price' }, maxPrice: { $max: '$price' } } },
    ]);
    const priceByProductId = new Map(relatedPrices.map((row) => [String(row._id), row]));
    const category = product.category as unknown as { _id: unknown; name: string; slug: string };
    const relatedProducts = relatedProductDocs.map((doc) => ({
      _id: doc._id,
      name: doc.name,
      slug: doc.slug,
      images: doc.images,
      brand: doc.brand,
      category: { _id: category._id, name: category.name, slug: category.slug },
      minPrice: priceByProductId.get(String(doc._id))?.minPrice ?? 0,
      maxPrice: priceByProductId.get(String(doc._id))?.maxPrice ?? 0,
    }));

    return { product, variants, reviews, relatedProducts };
  },

  listActiveCategories() {
    return Category.find({ status: 'active' }).lean();
  },

  listActiveBrands() {
    return Brand.find({ status: 'active' }).sort('name');
  },

  listActiveBanners() {
    return Banner.find({ status: 'active' });
  },

  listActiveSliders() {
    return Slider.find({ status: 'active' }).sort('order');
  },

  findPublishedCmsPage(slug: string) {
    return CmsPage.findOne({ slug, status: 'published' });
  },

  async featuredProducts(limit: number) {
    // Reuses listProducts' pricing pipeline (via a synthetic "newest" query)
    // so featured products carry the same brand/minPrice/maxPrice shape as
    // every other ProductSummary in the app — no separate lightweight type
    // for the homepage to special-case.
    const query: CatalogProductsQuery = { page: 1, limit, sort: 'newest' };
    const { items } = await catalogRepository.listProducts(query);
    return items;
  },

  async listPublishedBlogPosts(page: number, limit: number) {
    const filter = { status: 'published' };
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      BlogPost.find(filter).populate('author', 'name').sort('-createdAt').skip(skip).limit(limit),
      BlogPost.countDocuments(filter),
    ]);
    return { items, total };
  },

  findPublishedBlogPostBySlug(slug: string) {
    return BlogPost.findOne({ slug, status: 'published' }).populate('author', 'name');
  },

  listActiveFaqs() {
    return Faq.find({ status: 'active' }).sort('category question').lean();
  },
};
