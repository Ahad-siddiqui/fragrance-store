// Return model — item-level return requests against an order.
import { Schema, model, type Document } from 'mongoose';

export interface IReturn extends Document {
  order: Schema.Types.ObjectId;
  user: Schema.Types.ObjectId;
  reason: string;
  status: 'requested' | 'approved' | 'rejected' | 'completed';
}

const returnSchema = new Schema<IReturn>(
  {
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['requested', 'approved', 'rejected', 'completed'], default: 'requested' },
  },
  { timestamps: true },
);

export const Return = model<IReturn>('Return', returnSchema);
