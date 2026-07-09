// Notifications feature types — mirrors apps/api/src/models/Notification.model.ts
// plus the request/response shapes the notifications API exposes.
export type NotificationTarget = 'all' | 'user';

export interface NotificationRecipient {
  _id: string;
  name: string;
  email: string;
}

export interface Notification {
  _id: string;
  type: string;
  message: string;
  isRead: boolean;
  status: 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
  user?: NotificationRecipient | string;
}

export interface SendNotificationInput {
  type: string;
  message: string;
  target: NotificationTarget;
  userId?: string;
  email?: string;
}

export interface UnreadCount {
  count: number;
}
