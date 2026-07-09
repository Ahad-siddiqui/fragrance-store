// cart service — business logic for the Cart module (guest + authenticated
// carts). Line-item prices are re-validated against the live variant price
// on every read, so a stale `priceAtAdd` never overcharges or undercharges
// the customer — checkout also re-prices independently as a second guard.
import { cartRepository } from './cart.repository';
import { AppError } from '../../utils/appError';
import { ProductVariant, Inventory, type ICart } from '../../models';
import type { CartOwner } from './cart.types';

interface CartLineView {
  variantId: string;
  sku: string;
  size: string;
  price: number;
  compareAtPrice?: number;
  quantity: number;
  product: { id: string; name: string; slug: string; image?: string } | null;
  lineTotal: number;
  inStock: boolean;
}

async function toView(cart: ICart) {
  await cartRepository.populate(cart);

  const lines: CartLineView[] = [];
  for (const item of cart.items) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const variant = item.variant as any;
    if (!variant) continue;
    const product = variant.product;
    // eslint-disable-next-line no-await-in-loop
    const inventory = await Inventory.findOne({ variant: variant._id });
    lines.push({
      variantId: String(variant._id),
      sku: variant.sku,
      size: variant.size,
      price: variant.price,
      compareAtPrice: variant.compareAtPrice,
      quantity: item.quantity,
      product: product
        ? { id: String(product._id), name: product.name, slug: product.slug, image: product.images?.[0] }
        : null,
      lineTotal: Math.round(variant.price * item.quantity * 100) / 100,
      inStock: (inventory?.quantity ?? 0) >= item.quantity,
    });
  }

  const subtotal = Math.round(lines.reduce((sum, line) => sum + line.lineTotal, 0) * 100) / 100;
  return { id: String(cart._id), items: lines, subtotal, itemCount: lines.reduce((n, l) => n + l.quantity, 0) };
}

export const cartService = {
  async getCart(owner: CartOwner) {
    const cart = await cartRepository.findOrCreate(owner);
    return toView(cart);
  },

  async addItem(owner: CartOwner, variantId: string, quantity: number) {
    const variant = await ProductVariant.findOne({ _id: variantId, status: 'active' });
    if (!variant) throw new AppError('This product variant is not available', 404, 'VARIANT_NOT_FOUND');

    const cart = await cartRepository.findOrCreate(owner);
    const existing = cart.items.find((item) => String(item.variant) === variantId);
    const requestedQuantity = Math.min((existing?.quantity ?? 0) + quantity, 20);

    // Cap at available stock so the cart can never hold more of an item
    // than can actually be fulfilled at checkout — checkout re-checks this
    // independently, but surfacing it here gives immediate feedback.
    const inventory = await Inventory.findOne({ variant: variant._id });
    const available = inventory?.quantity ?? 0;
    if (available <= 0) throw new AppError('This item is currently out of stock', 409, 'OUT_OF_STOCK');
    const finalQuantity = Math.min(requestedQuantity, available);

    if (existing) {
      existing.quantity = finalQuantity;
    } else {
      cart.items.push({ variant: variant._id, quantity: finalQuantity, priceAtAdd: variant.price } as never);
    }
    await cartRepository.save(cart);
    return toView(cart);
  },

  async updateItem(owner: CartOwner, variantId: string, quantity: number) {
    const cart = await cartRepository.findOrCreate(owner);
    if (quantity <= 0) {
      cart.items = cart.items.filter((item) => String(item.variant) !== variantId) as never;
    } else {
      const existing = cart.items.find((item) => String(item.variant) === variantId);
      if (!existing) throw new AppError('Item not found in cart', 404, 'ITEM_NOT_FOUND');

      const inventory = await Inventory.findOne({ variant: existing.variant });
      const available = inventory?.quantity ?? 0;
      if (available <= 0) throw new AppError('This item is currently out of stock', 409, 'OUT_OF_STOCK');
      existing.quantity = Math.min(quantity, available);
    }
    await cartRepository.save(cart);
    return toView(cart);
  },

  async removeItem(owner: CartOwner, variantId: string) {
    const cart = await cartRepository.findOrCreate(owner);
    cart.items = cart.items.filter((item) => String(item.variant) !== variantId) as never;
    await cartRepository.save(cart);
    return toView(cart);
  },

  async clear(owner: CartOwner) {
    const cart = await cartRepository.findOrCreate(owner);
    cart.items = [] as never;
    await cartRepository.save(cart);
    return toView(cart);
  },

  async merge(userId: string, guestId: string) {
    const guestCart = await cartRepository.findByOwner({ guestId });
    if (!guestCart || guestCart.items.length === 0) {
      return cartService.getCart({ userId });
    }

    const userCart = await cartRepository.findOrCreate({ userId });
    for (const guestItem of guestCart.items) {
      const existing = userCart.items.find((item) => String(item.variant) === String(guestItem.variant));
      if (existing) {
        existing.quantity = Math.min(existing.quantity + guestItem.quantity, 20);
      } else {
        userCart.items.push(guestItem);
      }
    }
    await cartRepository.save(userCart);
    await cartRepository.deleteByOwner({ guestId });
    return toView(userCart);
  },
};
