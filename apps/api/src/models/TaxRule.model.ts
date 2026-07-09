// TaxRule model — tax percentage by region/category.
import { Schema, model, type Document } from 'mongoose';

export interface ITaxRule extends Document {
  region: string;
  category?: Schema.Types.ObjectId;
  percentage: number;
  status: 'active' | 'inactive';
}

const taxRuleSchema = new Schema<ITaxRule>(
  {
    region: { type: String, required: true, index: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category' },
    percentage: { type: Number, required: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true },
);

export const TaxRule = model<ITaxRule>('TaxRule', taxRuleSchema);
