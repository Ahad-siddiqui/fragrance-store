// ShippingMethod model — rate per zone (flat, weight-based, or free-threshold).
import { Schema, model, type Document } from 'mongoose';

export interface IShippingMethod extends Document {
  zone: Schema.Types.ObjectId;
  name: string;
  rate: number;
  status: 'active' | 'inactive';
}

const shippingMethodSchema = new Schema<IShippingMethod>(
  {
    zone: { type: Schema.Types.ObjectId, ref: 'ShippingZone', required: true, index: true },
    name: { type: String, required: true },
    rate: { type: Number, required: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true },
);

export const ShippingMethod = model<IShippingMethod>('ShippingMethod', shippingMethodSchema);
