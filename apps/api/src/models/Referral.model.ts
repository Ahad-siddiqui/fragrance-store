// Referral model — referral codes and conversion tracking.
import { Schema, model, type Document } from 'mongoose';

export interface IReferral extends Document {
  referrer: Schema.Types.ObjectId;
  code: string;
  referredUser?: Schema.Types.ObjectId;
  status: 'pending' | 'converted' | 'expired';
}

const referralSchema = new Schema<IReferral>(
  {
    referrer: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    code: { type: String, required: true, unique: true, index: true },
    referredUser: { type: Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['pending', 'converted', 'expired'], default: 'pending' },
  },
  { timestamps: true },
);

export const Referral = model<IReferral>('Referral', referralSchema);
