// Notifications feature API service layer — customer's own notifications
// (/notifications/me...) plus the admin "send" action (/notifications/send).
import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type { Notification, SendNotificationInput, UnreadCount } from '../types';

export const notificationsService = {
  listMine: (page: number, limit = 20) =>
    apiClient
      .get<ApiResponse<Notification[]>>('/notifications/me', { params: { page, limit } })
      .then((r) => r.data),

  unreadCount: () =>
    apiClient.get<ApiResponse<UnreadCount>>('/notifications/me/unread-count').then((r) => r.data.data),

  markRead: (id: string) =>
    apiClient.patch<ApiResponse<Notification>>(`/notifications/me/${id}/read`).then((r) => r.data.data),

  markAllRead: () => apiClient.patch<ApiResponse<null>>('/notifications/me/read-all').then((r) => r.data.data),

  send: (data: SendNotificationInput) =>
    apiClient.post<ApiResponse<Notification[]>>('/notifications/send', data).then((r) => r.data.data),
};
