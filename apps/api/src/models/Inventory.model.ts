// Inventory model — stock ledger per variant/warehouse.
import { Schema, model, type Document } from 'mongoose';

export interface IInventory extends Document {
  variant: Schema.Types.ObjectId;
  quantity: number;
  status: 'active' | 'inactive';
}

const inventorySchema = new Schema<IInventory>(
  {
    variant: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true, index: true },
    quantity: { type: Number, required: true, default: 0 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true },
);

export const Inventory = model<IInventory>('Inventory', inventorySchema);
