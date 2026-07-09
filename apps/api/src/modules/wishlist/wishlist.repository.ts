// wishlist repository — Mongoose queries for the Wishlist module. One
// wishlist document per user (enforced by a unique index on Wishlist.user).
import { Wishlist, type IWishlist } from '../../models';

export const wishlistRepository = {
  async findOrCreate(userId: string): Promise<IWishlist> {
    const existing = await Wishlist.findOne({ user: userId });
    if (existing) return existing;
    return Wishlist.create({ user: userId, products: [] });
  },

  findPopulated(userId: string) {
    return Wishlist.findOne({ user: userId }).populate({
      path: 'products',
      select: 'name slug images status brand category',
      match: { status: 'active' },
      populate: [
        { path: 'brand', select: 'name slug' },
        { path: 'category', select: 'name slug' },
      ],
    });
  },

  save(wishlist: IWishlist) {
    return wishlist.save();
  },
};
