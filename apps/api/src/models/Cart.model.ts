// Cart model — active cart, embedded line items (bounded, one-to-few data).
import { Schema, model, type Document } from 'mongoose';

interface ICartItem {
  variant: Schema.Types.ObjectId;
  quantity: number;
  priceAtAdd: number;
}

export interface ICart extends Document {
  user?: Schema.Types.ObjectId;
  guestId?: string;
  items: ICartItem[];
  status: 'active' | 'converted' | 'abandoned';
}

const cartItemSchema = new Schema<ICartItem>(
  {
    variant: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
    quantity: { type: Number, required: true, min: 1 },
    priceAtAdd: { type: Number, required: true },
  },
  { _id: false },
);

const cartSchema = new Schema<ICart>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    guestId: { type: String, index: true },
    items: { type: [cartItemSchema], default: [] },
    status: { type: String, enum: ['active', 'converted', 'abandoned'], default: 'active' },
  },
  { timestamps: true },
);

export const Cart = model<ICart>('Cart', cartSchema);
