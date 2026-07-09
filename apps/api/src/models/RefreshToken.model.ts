// RefreshToken model — hashed refresh tokens per device/session, supports
// rotation and reuse-detection based revocation.
import { Schema, model, type Document } from 'mongoose';

export interface IRefreshToken extends Document {
  user: Schema.Types.ObjectId;
  tokenHash: string;
  userAgent?: string;
  ip?: string;
  rememberMe: boolean;
  expiresAt: Date;
  status: 'active' | 'revoked';
}

const refreshTokenSchema = new Schema<IRefreshToken>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true, index: true },
    userAgent: { type: String },
    ip: { type: String },
    rememberMe: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    status: { type: String, enum: ['active', 'revoked'], default: 'active', index: true },
  },
  { timestamps: true },
);

export const RefreshToken = model<IRefreshToken>('RefreshToken', refreshTokenSchema);
