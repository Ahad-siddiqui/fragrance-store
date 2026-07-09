// returns repository — Mongoose queries for the Returns module.
import type { FilterQuery } from 'mongoose';
import { Return, type IReturn } from '../../models';
import { createCrudRepository, type ListParams } from '../../utils/crud.repository';

const baseRepository = createCrudRepository<IReturn>(Return, ['reason']);

export const returnsRepository = {
  ...baseRepository,

  // Deliberately does NOT override the generic factory's `findById` — that
  // method backs returns.service.ts#decide(), which reads `returnDoc.order`
  // as a plain id (`String(returnDoc.order)`) to look up the order/payment.
  // Populating it there would replace the ObjectId with a sub-document and
  // break that lookup, so a populated variant is exposed separately for
  // admin detail reads that only display data (never mutate/re-save it).
  findByIdDetailed(id: string) {
    return Return.findById(id).populate('order', 'orderNumber total status').populate('user', 'name email');
  },

  // Overrides the generic factory's `list` (which has no populate hook) to
  // resolve order/customer details for the admin table — mirrors the same
  // pattern orders.repository.ts uses for its "Customer" column.
  async list(params: ListParams, extraFilter: FilterQuery<IReturn> = {}) {
    const { page, limit, search, sort = '-createdAt' } = params;
    const filter: FilterQuery<IReturn> = { ...extraFilter };
    if (search) {
      (filter as Record<string, unknown>).reason = { $regex: search, $options: 'i' };
    }
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Return.find(filter)
        .populate('order', 'orderNumber total status')
        .populate('user', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Return.countDocuments(filter),
    ]);
    return { items, total };
  },

  // Guards against opening a second return request on an order that already
  // has one in flight (requested/approved/completed) — only a fully
  // 'rejected' return frees the order up to be requested again.
  findMineByOrder(userId: string, orderId: string) {
    return Return.findOne({ user: userId, order: orderId, status: { $ne: 'rejected' } });
  },

  async listForUser(userId: string, params: { page: number; limit: number }) {
    const { page, limit } = params;
    const skip = (page - 1) * limit;
    const filter: FilterQuery<IReturn> = { user: userId };
    const [items, total] = await Promise.all([
      Return.find(filter).populate('order', 'orderNumber total status').sort('-createdAt').skip(skip).limit(limit),
      Return.countDocuments(filter),
    ]);
    return { items, total };
  },
};
