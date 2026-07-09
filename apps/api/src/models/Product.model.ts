// Product model — core catalog entity. Variant-specific data (price/stock/SKU)
// lives in ProductVariant, not here.
import { Schema, model, type Document } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  images: string[];
  brand: Schema.Types.ObjectId;
  category: Schema.Types.ObjectId;
  subcategory?: Schema.Types.ObjectId;
  status: 'draft' | 'active' | 'archived';
}

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: '' },
    // Cloudinary URLs; images[0] is treated as the primary/listing image.
    images: { type: [String], default: [] },
    brand: { type: Schema.Types.ObjectId, ref: 'Brand', required: true, index: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    subcategory: { type: Schema.Types.ObjectId, ref: 'Subcategory' },
    status: { type: String, enum: ['draft', 'active', 'archived'], default: 'draft', index: true },
  },
  { timestamps: true },
);

productSchema.index({ name: 'text', description: 'text' });

export const Product = model<IProduct>('Product', productSchema);
