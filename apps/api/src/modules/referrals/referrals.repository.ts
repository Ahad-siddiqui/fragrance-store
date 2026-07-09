// referrals repository — Mongoose queries for the Referrals module.
// Referral rows are an append-only audit trail of successful redemptions
// (one row per redemption); a user's own permanent shareable code lives in
// the separate ReferralCode collection (see referrals.service.ts).
import { Referral, type IReferral } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const referralsRepository = createCrudRepository<IReferral>(Referral, ['code']);

export function findByCode(code: string) {
  return Referral.findOne({ code });
}

export function findByReferrer(userId: string) {
  return Referral.find({ referrer: userId }).sort('-createdAt');
}

export function findByReferredUser(userId: string) {
  return Referral.findOne({ referredUser: userId });
}

export function create(data: Partial<IReferral>) {
  return Referral.create(data);
}
