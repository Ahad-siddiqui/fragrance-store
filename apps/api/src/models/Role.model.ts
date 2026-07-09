// Role model — RBAC role definitions with composable permission lists.
import { Schema, model, type Document } from 'mongoose';

export interface IRole extends Document {
  name: string;
  permissions: string[];
  status: 'active' | 'inactive';
}

const roleSchema = new Schema<IRole>(
  {
    name: { type: String, required: true, unique: true },
    permissions: { type: [String], default: [] },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true },
);

export const Role = model<IRole>('Role', roleSchema);
