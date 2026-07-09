// loyalty repository — Mongoose queries for the Loyalty module.
import { Types } from 'mongoose';
import { LoyaltyTransaction, type ILoyaltyTransaction } from '../../models';
import { createCrudRepository, type ListParams, type ListResult } from '../../utils/crud.repository';

// Kept for symmetry with other modules; admin listing uses listAllPopulated
// below instead, since the generic `list()` here doesn't populate `user`.
export const loyaltyRepository = createCrudRepository<ILoyaltyTransaction>(LoyaltyTransaction, []);

// Mirrors createCrudRepository's list() pagination, but populates `user`
// (name/email only) so the admin table can render the customer without a
// second round trip.
export async function listAllPopulated(params: ListParams): Promise<ListResult<ILoyaltyTransaction>> {
  const { page, limit, sort = '-createdAt' } = params;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    LoyaltyTransaction.find({}).sort(sort).skip(skip).limit(limit).populate('user', 'name email'),
    LoyaltyTransaction.countDocuments({}),
  ]);

  return { items, total };
}

// Sum of points across every still-active transaction for a user. Reversed
// transactions (if ever introduced) are excluded by design.
export async function balanceForUser(userId: string): Promise<number> {
  const result = await LoyaltyTransaction.aggregate<{ _id: null; total: number }>([
    { $match: { user: new Types.ObjectId(userId), status: 'active' } },
    { $group: { _id: null, total: { $sum: '$points' } } },
  ]);
  return result[0]?.total ?? 0;
}

export async function historyForUser(
  userId: string,
  { page, limit }: { page: number; limit: number },
): Promise<ListResult<ILoyaltyTransaction>> {
  const filter = { user: userId };
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    LoyaltyTransaction.find(filter).sort('-createdAt').skip(skip).limit(limit),
    LoyaltyTransaction.countDocuments(filter),
  ]);

  return { items, total };
}

// Idempotency guard for earnForOrder — an order can only ever earn points once.
export async function hasEarnedForOrder(orderId: string): Promise<boolean> {
  const existing = await LoyaltyTransaction.findOne({ order: orderId, type: 'earned' });
  return existing !== null;
}

export function create(data: Partial<ILoyaltyTransaction>) {
  return LoyaltyTransaction.create(data);
}
