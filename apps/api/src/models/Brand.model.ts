// Brand model — fragrance houses.
import { Schema, model, type Document } from 'mongoose';

export interface IBrand extends Document {
  name: string;
  slug: string;
  status: 'active' | 'inactive';
}

const brandSchema = new Schema<IBrand>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true },
);

export const Brand = model<IBrand>('Brand', brandSchema);
