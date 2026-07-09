// checkout repository — Mongoose queries for the Checkout module: atomic
// order-number sequencing (via Counter) and the Order write itself.
import { Counter, Order, Inventory, Coupon, type IOrder } from '../../models';
import type { ClientSession } from 'mongoose';

export const checkoutRepository = {
  async nextOrderNumber(session?: ClientSession): Promise<string> {
    const counter = await Counter.findOneAndUpdate(
      { key: 'order' },
      { $inc: { seq: 1 } },
      { upsert: true, new: true, session },
    );
    return `ORD-${String(100000 + counter.seq)}`;
  },

  createOrder(data: Partial<IOrder>, session?: ClientSession) {
    return Order.create([data], { session }).then(([order]) => order);
  },

  decrementInventory(variantId: string, quantity: number, session?: ClientSession) {
    return Inventory.findOneAndUpdate(
      { variant: variantId, quantity: { $gte: quantity } },
      { $inc: { quantity: -quantity } },
      { session, new: true },
    );
  },

  incrementCouponUsage(couponId: string, session?: ClientSession) {
    return Coupon.findByIdAndUpdate(couponId, { $inc: { usedCount: 1 } }, { session });
  },
};
