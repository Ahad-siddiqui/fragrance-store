// Payment model — one transaction record per gateway attempt.
import { Schema, model, type Document } from 'mongoose';

export interface IPayment extends Document {
  order: Schema.Types.ObjectId;
  provider: 'stripe' | 'paypal' | 'easypaisa' | 'jazzcash' | 'cod';
  reference: string;
  amount: number;
  status: 'pending' | 'succeeded' | 'failed' | 'refunded';
}

const paymentSchema = new Schema<IPayment>(
  {
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    provider: { type: String, enum: ['stripe', 'paypal', 'easypaisa', 'jazzcash', 'cod'], required: true },
    reference: { type: String, required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'succeeded', 'failed', 'refunded'], default: 'pending' },
  },
  { timestamps: true },
);

export const Payment = model<IPayment>('Payment', paymentSchema);
