// reviews service — moderation queue: list/filter by status, approve/reject,
// delete. Reviews are created by customers at checkout-review time (not yet
// built), so there is no admin "create" action here by design.
import { reviewsRepository } from './reviews.repository';
import { AppError } from '../../utils/appError';
import { Order, ProductVariant, Review } from '../../models';
import type { ReviewsListQuery, CreateReviewInput } from './reviews.validation';

export const reviewsService = {
  // A customer may review a product only after a delivered order containing
  // one of that product's variants, and only once per product.
  async create(userId: string, input: CreateReviewInput) {
    const alreadyReviewed = await Review.findOne({ product: input.productId, user: userId });
    if (alreadyReviewed) {
      throw new AppError('You have already reviewed this product', 409, 'ALREADY_REVIEWED');
    }

    const variantIds = (await ProductVariant.find({ product: input.productId }).select('_id')).map((v) => v._id);
    const purchase = await Order.findOne({
      user: userId,
      status: 'delivered',
      'items.variant': { $in: variantIds },
    });
    if (!purchase) {
      throw new AppError(
        'You can only review products from a delivered order',
        403,
        'NOT_VERIFIED_PURCHASE',
      );
    }

    return Review.create({
      product: input.productId,
      user: userId,
      order: purchase._id,
      rating: input.rating,
      comment: input.comment,
      isVerifiedPurchase: true,
      status: 'pending',
    });
  },

  async list(query: ReviewsListQuery) {
    const filter: Record<string, unknown> = {};
    if (query.status) filter.status = query.status;
    const { items, total } = await reviewsRepository.list(
      { page: query.page, limit: query.limit, sort: query.sort },
      filter,
    );
    return { items, meta: { page: query.page, limit: query.limit, total } };
  },

  async updateStatus(id: string, status: 'approved' | 'rejected') {
    const review = await reviewsRepository.updateStatus(id, status);
    if (!review) throw new AppError('Review not found', 404, 'NOT_FOUND');
    return review;
  },

  async remove(id: string) {
    const review = await reviewsRepository.deleteById(id);
    if (!review) throw new AppError('Review not found', 404, 'NOT_FOUND');
  },

  countPending() {
    return reviewsRepository.countPending();
  },
};
