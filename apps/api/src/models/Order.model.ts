// Order model — header + embedded line items + status history.
import { Schema, model, type Document } from 'mongoose';

interface IOrderItem {
  variant: Schema.Types.ObjectId;
  quantity: number;
  priceAtPurchase: number;
}

interface IOrderGiftCard {
  code: string;
  amount: number;
}

export interface IOrder extends Document {
  orderNumber: string;
  user: Schema.Types.ObjectId;
  items: IOrderItem[];
  shippingAddress: Schema.Types.ObjectId;
  coupon?: Schema.Types.ObjectId;
  giftCard?: IOrderGiftCard;
  total: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    variant: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
    quantity: { type: Number, required: true },
    priceAtPurchase: { type: Number, required: true },
  },
  { _id: false },
);

const orderGiftCardSchema = new Schema<IOrderGiftCard>(
  {
    code: { type: String, required: true },
    amount: { type: Number, required: true },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: { type: [orderItemSchema], required: true },
    shippingAddress: { type: Schema.Types.ObjectId, ref: 'Address', required: true },
    coupon: { type: Schema.Types.ObjectId, ref: 'Coupon' },
    giftCard: { type: orderGiftCardSchema },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
      index: true,
    },
  },
  { timestamps: true },
);

orderSchema.index({ user: 1, createdAt: -1 });

export const Order = model<IOrder>('Order', orderSchema);
