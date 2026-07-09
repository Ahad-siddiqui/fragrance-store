// loyalty service — points accrual/redemption for the Loyalty module.
import { AppError } from '../../utils/appError';
import type { PaginationQuery } from '../../utils/commonValidation';
import {
  listAllPopulated,
  balanceForUser,
  historyForUser,
  hasEarnedForOrder,
  create,
} from './loyalty.repository';
import type { ILoyaltyTransaction } from '../../models';
import type { AdjustLoyaltyInput } from './loyalty.validation';

// Minimal shape earnForOrder needs. A full Mongoose Order document (with
// _id/user/total plus everything else) satisfies this structurally, so the
// future order-status-update integration can pass the order document straight
// through without any mapping.
export interface EarnableOrder {
  _id: unknown;
  user: unknown;
  total: number;
}

/**
 * Awards loyalty points for a delivered order. Idempotent: safe to call more
 * than once for the same order (e.g. if the delivered-status trigger fires
 * twice) — a second call is a no-op because hasEarnedForOrder short-circuits.
 *
 * Business rule (intentionally simple, easy to change later): 1 point per
 * whole currency unit spent, i.e. Math.floor(order.total). Swap this line for
 * a multiplier/tiered rate if the program evolves.
 */
export async function earnForOrder(order: EarnableOrder): Promise<ILoyaltyTransaction | null> {
  const orderId = String(order._id);

  const alreadyEarned = await hasEarnedForOrder(orderId);
  if (alreadyEarned) return null;

  const points = Math.floor(order.total);
  if (points <= 0) return null;

  return create({
    user: order.user as ILoyaltyTransaction['user'],
    order: order._id as ILoyaltyTransaction['order'],
    points,
    type: 'earned',
    status: 'active',
  });
}

/**
 * Redeems `points` from a user's balance (e.g. for a checkout discount).
 * Exported for a future checkout integration pass — not wired into checkout
 * in this pass. Throws AppError('INSUFFICIENT_POINTS') if the balance can't
 * cover the redemption.
 */
export async function redeem(userId: string, points: number, reason: string): Promise<ILoyaltyTransaction> {
  if (!Number.isInteger(points) || points <= 0) {
    throw new AppError('Points to redeem must be a positive whole number', 400, 'INVALID_POINTS');
  }
  if (!reason?.trim()) {
    throw new AppError('A reason is required to redeem points', 400, 'VALIDATION_ERROR');
  }

  const balance = await balanceForUser(userId);
  if (balance < points) {
    throw new AppError('Insufficient loyalty points balance', 400, 'INSUFFICIENT_POINTS');
  }

  return create({
    user: userId as unknown as ILoyaltyTransaction['user'],
    points: -points,
    type: 'redeemed',
    status: 'active',
  });
}

// Admin manual balance correction — no associated order. Positive points
// are recorded as a bonus ('earned'); negative points as a correction
// ('redeemed'), matching the model's two-bucket transaction typing.
export async function adjust(input: AdjustLoyaltyInput, actorId?: string): Promise<ILoyaltyTransaction> {
  // actorId isn't persisted yet — LoyaltyTransaction has no createdBy/actor
  // field — but is kept in the signature for a future admin-audit-log pass.
  void actorId;
  return create({
    user: input.userId as unknown as ILoyaltyTransaction['user'],
    points: input.points,
    type: input.points >= 0 ? 'earned' : 'redeemed',
    status: 'active',
  });
}

export async function myBalance(userId: string) {
  const balance = await balanceForUser(userId);
  return { balance };
}

export async function myHistory(userId: string, query: PaginationQuery) {
  const { items, total } = await historyForUser(userId, { page: query.page, limit: query.limit });
  return { items, meta: { page: query.page, limit: query.limit, total } };
}

export async function adminList(query: PaginationQuery) {
  const { items, total } = await listAllPopulated({
    page: query.page,
    limit: query.limit,
    search: query.search,
    sort: query.sort,
  });
  return { items, meta: { page: query.page, limit: query.limit, total } };
}
