// Category model — self-referencing taxonomy (parent = null for top-level,
// parent = ObjectId for subcategories).
import { Schema, model, type Document } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  slug: string;
  parent?: Schema.Types.ObjectId | null;
  status: 'active' | 'inactive';
}

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    parent: { type: Schema.Types.ObjectId, ref: 'Category', default: null, index: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true },
);

export const Category = model<ICategory>('Category', categorySchema);
