// wishlist service — business logic for the Wishlist module. Always scoped
// to the authenticated user; there is no concept of a guest wishlist.
import { wishlistRepository } from './wishlist.repository';
import { ProductVariant } from '../../models';

export const wishlistService = {
  async get(userId: string) {
    await wishlistRepository.findOrCreate(userId);
    const populated = await wishlistRepository.findPopulated(userId);
    const products = populated?.products ?? [];

    // Wishlist cards render through the same ProductCard as every other
    // listing on the storefront, so they need minPrice/maxPrice too — not
    // just name/slug/images.
    const productIds = products.map((p) => (p as unknown as { _id: unknown })._id);
    const prices = await ProductVariant.aggregate([
      { $match: { product: { $in: productIds }, status: 'active' } },
      { $group: { _id: '$product', minPrice: { $min: '$price' }, maxPrice: { $max: '$price' } } },
    ]);
    const priceByProductId = new Map(prices.map((row) => [String(row._id), row]));

    const productsWithPricing = products.map((p) => {
      const doc = p as unknown as {
        _id: unknown;
        name: string;
        slug: string;
        images: string[];
        brand: unknown;
        category: unknown;
      };
      const price = priceByProductId.get(String(doc._id));
      return {
        _id: doc._id,
        name: doc.name,
        slug: doc.slug,
        images: doc.images,
        brand: doc.brand,
        category: doc.category,
        minPrice: price?.minPrice ?? 0,
        maxPrice: price?.maxPrice ?? 0,
      };
    });

    return {
      productIds: products.map((p) => String((p as { _id: unknown })._id)),
      products: productsWithPricing,
    };
  },

  async add(userId: string, productId: string) {
    const wishlist = await wishlistRepository.findOrCreate(userId);
    const alreadyIn = wishlist.products.some((id) => String(id) === productId);
    if (!alreadyIn) {
      wishlist.products.push(productId as never);
      await wishlistRepository.save(wishlist);
    }
    return wishlistService.get(userId);
  },

  async remove(userId: string, productId: string) {
    const wishlist = await wishlistRepository.findOrCreate(userId);
    wishlist.products = wishlist.products.filter((id) => String(id) !== productId) as never;
    await wishlistRepository.save(wishlist);
    return wishlistService.get(userId);
  },
};
