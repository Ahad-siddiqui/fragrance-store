// ReferralCode model — a user's own permanent, collision-free shareable
// referral code. Kept separate from Referral (which records one specific
// successful redemption and enforces `code: unique`, so it cannot also
// represent a reusable "master" code shared with many people).
import { Schema, model, type Document } from 'mongoose';

export interface IReferralCode extends Document {
  user: Schema.Types.ObjectId;
  code: string;
}

const referralCodeSchema = new Schema<IReferralCode>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    code: { type: String, required: true, unique: true, index: true },
  },
  { timestamps: true },
);

export const ReferralCode = model<IReferralCode>('ReferralCode', referralCodeSchema);
