// ShippingZone model — regions grouped for shipping-rate purposes.
import { Schema, model, type Document } from 'mongoose';

export interface IShippingZone extends Document {
  name: string;
  regions: string[];
  status: 'active' | 'inactive';
}

const shippingZoneSchema = new Schema<IShippingZone>(
  {
    name: { type: String, required: true },
    regions: { type: [String], default: [] },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true },
);

export const ShippingZone = model<IShippingZone>('ShippingZone', shippingZoneSchema);
