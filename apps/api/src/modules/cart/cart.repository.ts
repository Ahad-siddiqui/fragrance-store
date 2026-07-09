// cart repository — Mongoose queries for the Cart module. Supports both a
// user-owned cart and a guestId-owned cart via the same document shape.
import { Cart, type ICart } from '../../models';
import type { CartOwner } from './cart.types';

function ownerFilter(owner: CartOwner) {
  return owner.userId ? { user: owner.userId, status: 'active' } : { guestId: owner.guestId, status: 'active' };
}

export const cartRepository = {
  findByOwner(owner: CartOwner) {
    return Cart.findOne(ownerFilter(owner));
  },

  async findOrCreate(owner: CartOwner): Promise<ICart> {
    const existing = await Cart.findOne(ownerFilter(owner));
    if (existing) return existing;
    return Cart.create(
      owner.userId ? { user: owner.userId, items: [] } : { guestId: owner.guestId, items: [] },
    );
  },

  save(cart: ICart) {
    return cart.save();
  },

  deleteByOwner(owner: CartOwner) {
    return Cart.deleteOne(ownerFilter(owner));
  },

  populate(cart: ICart) {
    return cart.populate({
      path: 'items.variant',
      populate: { path: 'product', select: 'name slug images status' },
    });
  },
};
