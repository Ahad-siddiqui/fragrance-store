// ProductVariant model — size/concentration/price/SKU per product.
import { Schema, model, type Document } from 'mongoose';

export interface IProductVariant extends Document {
  product: Schema.Types.ObjectId;
  sku: string;
  size: string;
  price: number;
  compareAtPrice?: number;
  status: 'active' | 'inactive';
}

const productVariantSchema = new Schema<IProductVariant>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    sku: { type: String, required: true, unique: true, index: true },
    // e.g. "50ml EDP", "100ml EDT" — the label shown in the storefront's variant picker.
    size: { type: String, required: true, trim: true },
    price: { type: Number, required: true },
    // Optional "was" price to render a strikethrough discount in the UI.
    compareAtPrice: { type: Number },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true },
);

export const ProductVariant = model<IProductVariant>('ProductVariant', productVariantSchema);
