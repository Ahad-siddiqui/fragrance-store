// orders repository — Mongoose queries for the Orders module. Orders are
// created by the (not-yet-built) checkout flow; the admin module only
// reads and transitions status.
import { Order, type IOrder } from '../../models';
import type { FilterQuery } from 'mongoose';
import type { ListParams } from '../../utils/crud.repository';

export const ordersRepository = {
  async list(params: ListParams, extraFilter: FilterQuery<IOrder> = {}) {
    const { page, limit, search, sort = '-createdAt' } = params;
    const filter: FilterQuery<IOrder> = { ...extraFilter };
    if (search) {
      filter.orderNumber = { $regex: search, $options: 'i' };
    }
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Order.find(filter).populate('user', 'name email').sort(sort).skip(skip).limit(limit),
      Order.countDocuments(filter),
    ]);
    return { items, total };
  },

  findByIdPopulated(id: string) {
    return Order.findById(id)
      .populate('user', 'name email')
      .populate('shippingAddress')
      .populate({ path: 'items.variant', populate: { path: 'product', select: 'name slug images' } });
  },

  async listByUser(userId: string, params: ListParams) {
    const { page, limit, sort = '-createdAt' } = params;
    const filter: FilterQuery<IOrder> = { user: userId };
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Order.find(filter)
        .populate({ path: 'items.variant', populate: { path: 'product', select: 'name slug images' } })
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Order.countDocuments(filter),
    ]);
    return { items, total };
  },

  findByIdForUser(id: string, userId: string) {
    return Order.findOne({ _id: id, user: userId })
      .populate('shippingAddress')
      .populate({ path: 'items.variant', populate: { path: 'product', select: 'name slug images' } });
  },

  updateStatus(id: string, status: string) {
    return Order.findByIdAndUpdate(id, { status }, { new: true });
  },

  countByStatus() {
    return Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  },
};
