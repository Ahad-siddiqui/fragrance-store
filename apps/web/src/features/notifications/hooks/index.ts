'use client';

// Notifications feature hooks — customer's own notifications (bell + history
// page) plus the admin "send" action used by the compose panel.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notificationsService } from '../services';
import type { SendNotificationInput } from '../types';

const UNREAD_COUNT_KEY = ['notifications', 'unread-count'];

export function useMyNotifications(page: number) {
  return useQuery({
    queryKey: ['notifications', 'mine', page],
    queryFn: () => notificationsService.listMine(page),
  });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: UNREAD_COUNT_KEY,
    queryFn: notificationsService.unreadCount,
    refetchInterval: 30_000,
  });
}

export function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsService.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function useMarkAllRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsService.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function useSendNotification() {
  return useMutation({
    mutationFn: (data: SendNotificationInput) => notificationsService.send(data),
  });
}
