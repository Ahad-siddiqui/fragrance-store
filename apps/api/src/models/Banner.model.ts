// Banner model — homepage/campaign promotional media.
import { Schema, model, type Document } from 'mongoose';

export interface IBanner extends Document {
  title: string;
  imageUrl: string;
  linkUrl?: string;
  status: 'active' | 'inactive';
}

const bannerSchema = new Schema<IBanner>(
  {
    title: { type: String, required: true },
    imageUrl: { type: String, required: true },
    linkUrl: { type: String },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true },
);

export const Banner = model<IBanner>('Banner', bannerSchema);
