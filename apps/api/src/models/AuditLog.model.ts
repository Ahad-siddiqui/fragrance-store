// AuditLog model — privileged admin action trail (who/what/when/before-after).
import { Schema, model, type Document } from 'mongoose';

export interface IAuditLog extends Document {
  actor: Schema.Types.ObjectId;
  action: string;
  targetType: string;
  targetId: Schema.Types.ObjectId;
  before?: unknown;
  after?: unknown;
  status: 'active';
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    actor: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    action: { type: String, required: true },
    targetType: { type: String, required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    before: { type: Schema.Types.Mixed },
    after: { type: Schema.Types.Mixed },
    status: { type: String, enum: ['active'], default: 'active' },
  },
  { timestamps: true },
);

export const AuditLog = model<IAuditLog>('AuditLog', auditLogSchema);
