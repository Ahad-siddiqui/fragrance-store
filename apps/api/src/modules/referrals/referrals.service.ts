// referrals service — referral code generation/conversion tracking.
//
// Design note: Referral.code is unique per row because each Referral
// document is an audit record of ONE successful redemption, not a user's
// reusable shareable code (a single referrer's code can legitimately be
// redeemed by many different people, which would collide with a unique
// index if we stored the shared code directly on every resulting row).
// The user's permanent, collision-free shareable code instead lives in the
// separate ReferralCode collection; `myCode()` finds-or-creates it there.
import { randomBytes } from 'crypto';
import { Coupon, Referral, ReferralCode, type ICoupon, type IReferral, type IReferralCode } from '../../models';
import { findByCode, findByReferredUser, findByReferrer, create as createReferralRow } from './referrals.repository';
import { AppError } from '../../utils/appError';
import type { PaginationQuery } from '../../utils/commonValidation';

const REFERRAL_COUPON_DISCOUNT_PERCENTAGE = 10;
const REFERRAL_COUPON_VALIDITY_DAYS = 90;
const REFERRAL_COUPON_USAGE_LIMIT = 1;

function randomCode(): string {
  return randomBytes(4).toString('hex').toUpperCase();
}

async function generateUniqueReferralCode(): Promise<string> {
  let code = randomCode();
  // eslint-disable-next-line no-await-in-loop
  while (await ReferralCode.findOne({ code })) {
    code = randomCode();
  }
  return code;
}

async function generateUniqueAuditCode(): Promise<string> {
  let code = randomCode();
  // eslint-disable-next-line no-await-in-loop
  while (await findByCode(code)) {
    code = randomCode();
  }
  return code;
}

async function generateUniqueCouponCode(): Promise<string> {
  let code = `REF-${randomCode()}`;
  // eslint-disable-next-line no-await-in-loop
  while (await Coupon.findOne({ code })) {
    code = `REF-${randomCode()}`;
  }
  return code;
}

function couponExpiry(): Date {
  return new Date(Date.now() + REFERRAL_COUPON_VALIDITY_DAYS * 24 * 60 * 60 * 1000);
}

async function createRewardCoupon(): Promise<ICoupon> {
  const code = await generateUniqueCouponCode();
  return Coupon.create({
    code,
    discountType: 'percentage',
    discountValue: REFERRAL_COUPON_DISCOUNT_PERCENTAGE,
    usageLimit: REFERRAL_COUPON_USAGE_LIMIT,
    usedCount: 0,
    expiresAt: couponExpiry(),
    status: 'active',
  });
}

/** Finds (or lazily creates) the caller's permanent shareable referral code. */
async function myCode(userId: string): Promise<IReferralCode> {
  const existing = await ReferralCode.findOne({ user: userId });
  if (existing) return existing;

  const code = await generateUniqueReferralCode();
  return ReferralCode.create({ user: userId as unknown as IReferralCode['user'], code });
}

/** Paginated list of referrals this user has successfully brought in. */
async function history(userId: string, query: PaginationQuery) {
  const { page, limit } = query;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    findByReferrer(userId).skip(skip).limit(limit).populate('referredUser', 'name email'),
    Referral.countDocuments({ referrer: userId }),
  ]);

  return { items, meta: { page, limit, total } };
}

/** Redeems someone else's referral code — rewards both parties with a coupon. */
async function redeem(redeemerId: string, code: string) {
  const normalizedCode = code.trim().toUpperCase();

  const referralCode = await ReferralCode.findOne({ code: normalizedCode });
  if (!referralCode) {
    throw new AppError('This referral code is invalid.', 404, 'INVALID_CODE');
  }

  if (referralCode.user.toString() === redeemerId) {
    throw new AppError('You cannot redeem your own referral code.', 400, 'CANNOT_REFER_SELF');
  }

  const alreadyReferred = await findByReferredUser(redeemerId);
  if (alreadyReferred) {
    throw new AppError('You have already redeemed a referral code.', 409, 'ALREADY_REFERRED');
  }

  let referral: IReferral;
  try {
    const auditCode = await generateUniqueAuditCode();
    referral = await createReferralRow({
      referrer: referralCode.user,
      code: auditCode,
      referredUser: redeemerId as unknown as IReferral['referredUser'],
      status: 'converted',
    });
  } catch {
    throw new AppError('Unable to record this referral. Please try again.', 500, 'REFERRAL_CREATE_FAILED');
  }

  let referrerCoupon: ICoupon;
  let redeemerCoupon: ICoupon;
  try {
    referrerCoupon = await createRewardCoupon();
    redeemerCoupon = await createRewardCoupon();
  } catch {
    throw new AppError(
      'Your referral was recorded, but the reward coupons could not be created. Please contact support.',
      500,
      'REWARD_COUPON_FAILED',
    );
  }

  return {
    referral,
    reward: {
      code: redeemerCoupon.code,
      discountType: redeemerCoupon.discountType,
      discountValue: redeemerCoupon.discountValue,
      expiresAt: redeemerCoupon.expiresAt,
    },
    referrerReward: {
      code: referrerCoupon.code,
      discountType: referrerCoupon.discountType,
      discountValue: referrerCoupon.discountValue,
      expiresAt: referrerCoupon.expiresAt,
    },
  };
}

/** Admin read-only list of every referral, with referrer/referred user populated. */
async function adminList(query: PaginationQuery) {
  const { page, limit } = query;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Referral.find({})
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .populate('referrer', 'name email')
      .populate('referredUser', 'name email'),
    Referral.countDocuments({}),
  ]);

  return { items, meta: { page, limit, total } };
}

async function adminGetById(id: string) {
  const item = await Referral.findById(id).populate('referrer', 'name email').populate('referredUser', 'name email');
  if (!item) throw new AppError('Referral not found', 404, 'NOT_FOUND');
  return item;
}

export const referralsService = {
  myCode,
  history,
  redeem,
  adminList,
  adminGetById,
};
