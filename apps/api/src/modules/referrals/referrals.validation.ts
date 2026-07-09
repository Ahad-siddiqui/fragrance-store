// referrals validation — Zod schemas for the Referrals module.
import { z } from 'zod';

export const redeemReferralSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(4, 'Referral code is too short')
    .max(24, 'Referral code is too long'),
});

export type RedeemReferralInput = z.infer<typeof redeemReferralSchema>;
