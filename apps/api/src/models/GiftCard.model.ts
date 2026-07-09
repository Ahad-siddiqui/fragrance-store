// GiftCard model — code, balance, expiry, redemption log.
import { Schema, model, type Document } from 'mongoose';

export interface IGiftCard extends Document {
  code: string;
  initialBalance: number;
  currentBalance: number;
  expiresAt?: Date;
  status: 'active' | 'redeemed' | 'expired';
}

const giftCardSchema = new Schema<IGiftCard>(
  {
    code: { type: String, required: true, unique: true, index: true },
    initialBalance: { type: Number, required: true },
    currentBalance: { type: Number, required: true },
    expiresAt: { type: Date },
    status: { type: String, enum: ['active', 'redeemed', 'expired'], default: 'active' },
  },
  { timestamps: true },
);

export const GiftCard = model<IGiftCard>('GiftCard', giftCardSchema);
