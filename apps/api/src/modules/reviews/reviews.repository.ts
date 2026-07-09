// reviews repository — Mongoose queries for the Reviews module.
import { Review, type IReview } from '../../models';
import type { FilterQuery } from 'mongoose';

interface ListParams {
  page: number;
  limit: number;
  sort?: string;
}

export const reviewsRepository = {
  async list(params: ListParams, extraFilter: FilterQuery<IReview> = {}) {
    const { page, limit, sort = '-createdAt' } = params;
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Review.find(extraFilter)
        .populate('product', 'name slug')
        .populate('user', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Review.countDocuments(extraFilter),
    ]);
    return { items, total };
  },

  findById(id: string) {
    return Review.findById(id);
  },

  updateStatus(id: string, status: string) {
    return Review.findByIdAndUpdate(id, { status }, { new: true });
  },

  deleteById(id: string) {
    return Review.findByIdAndDelete(id);
  },

  countPending() {
    return Review.countDocuments({ status: 'pending' });
  },
};
