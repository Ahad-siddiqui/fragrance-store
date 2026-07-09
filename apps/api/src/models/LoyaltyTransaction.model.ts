// LoyaltyTransaction model — points earned/redeemed per user/order.
import { Schema, model, type Document } from 'mongoose';

export interface ILoyaltyTransaction extends Document {
  user: Schema.Types.ObjectId;
  order?: Schema.Types.ObjectId;
  points: number;
  type: 'earned' | 'redeemed' | 'expired';
  status: 'active' | 'reversed';
}

const loyaltyTransactionSchema = new Schema<ILoyaltyTransaction>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    order: { type: Schema.Types.ObjectId, ref: 'Order' },
    points: { type: Number, required: true },
    type: { type: String, enum: ['earned', 'redeemed', 'expired'], required: true },
    status: { type: String, enum: ['active', 'reversed'], default: 'active' },
  },
  { timestamps: true },
);

export const LoyaltyTransaction = model<ILoyaltyTransaction>(
  'LoyaltyTransaction',
  loyaltyTransactionSchema,
);
