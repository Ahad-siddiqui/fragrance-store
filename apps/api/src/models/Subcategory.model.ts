// Subcategory model — kept distinct from Category for explicit query/index
// separation, references its parent category.
import { Schema, model, type Document } from 'mongoose';

export interface ISubcategory extends Document {
  name: string;
  slug: string;
  category: Schema.Types.ObjectId;
  status: 'active' | 'inactive';
}

const subcategorySchema = new Schema<ISubcategory>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true },
);

export const Subcategory = model<ISubcategory>('Subcategory', subcategorySchema);
