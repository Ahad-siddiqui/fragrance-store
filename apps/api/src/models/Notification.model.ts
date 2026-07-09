// Notification model — in-app/email notification log per user.
import { Schema, model, type Document } from 'mongoose';

export interface INotification extends Document {
  user: Schema.Types.ObjectId;
  type: string;
  message: string;
  isRead: boolean;
  status: 'active' | 'archived';
}

const notificationSchema = new Schema<INotification>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    status: { type: String, enum: ['active', 'archived'], default: 'active' },
  },
  { timestamps: true },
);

export const Notification = model<INotification>('Notification', notificationSchema);
