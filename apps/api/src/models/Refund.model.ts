// Refund model — refund transaction tied to a return + original payment.
import { Schema, model, type Document } from 'mongoose';

export interface IRefund extends Document {
  return: Schema.Types.ObjectId;
  payment: Schema.Types.ObjectId;
  amount: number;
  status: 'pending' | 'processed' | 'failed';
}

const refundSchema = new Schema<IRefund>(
  {
    return: { type: Schema.Types.ObjectId, ref: 'Return', required: true, index: true },
    payment: { type: Schema.Types.ObjectId, ref: 'Payment', required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'processed', 'failed'], default: 'pending' },
  },
  { timestamps: true },
);

export const Refund = model<IRefund>('Refund', refundSchema);
