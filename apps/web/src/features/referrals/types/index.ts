// Referrals feature types — a customer's own shareable code, redemption
// history, and the reward returned by a successful redemption.
export type ReferralStatus = 'pending' | 'converted' | 'expired';

export interface ReferralCode {
  _id: string;
  user: string;
  code: string;
  createdAt: string;
}

export interface ReferredUserSummary {
  _id: string;
  name: string;
  email: string;
}

export interface ReferralHistoryItem {
  _id: string;
  referrer: string;
  code: string;
  referredUser?: ReferredUserSummary;
  status: ReferralStatus;
  createdAt: string;
}

export interface ReferralReward {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  expiresAt: string;
}

export interface RedeemReferralResult {
  referral: ReferralHistoryItem;
  reward: ReferralReward;
  referrerReward: ReferralReward;
}

export interface AdminReferralItem {
  _id: string;
  referrer: ReferredUserSummary;
  code: string;
  referredUser?: ReferredUserSummary;
  status: ReferralStatus;
  createdAt: string;
}
