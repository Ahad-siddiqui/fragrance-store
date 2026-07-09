'use client';

// Bell icon mounted in the Navbar for authenticated users only. Shows an
// unread-count badge and a dropdown panel with recent notifications; full
// history lives at /account/notifications.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, BellOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMarkAllRead, useMarkRead, useMyNotifications, useUnreadCount } from '@/features/notifications/hooks';
import { formatRelativeTime } from '@/features/notifications/utils';

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: unread } = useUnreadCount();
  const { data: list } = useMyNotifications(1);
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

  useEffect(() => {
    if (!isOpen) return undefined;
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const notifications = list?.data ?? [];
  const unreadCount = unread?.count ?? 0;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label="Notifications"
        className="relative rounded-md p-2 hover:bg-muted"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] text-accent-foreground">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-lg border border-border bg-background shadow-lg">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="font-serif text-sm">Notifications</p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllRead.mutate()}
                disabled={markAllRead.isPending}
                className="text-xs font-medium text-accent underline underline-offset-4 disabled:opacity-60"
              >
                Mark all read
              </button>
            )}
          </div>

          <ul className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <li className="flex flex-col items-center gap-2 px-4 py-8 text-center text-sm text-muted-foreground">
                <BellOff size={20} />
                You have no notifications yet.
              </li>
            ) : (
              notifications.map((notification) => (
                <li key={notification._id} className="border-b border-border last:border-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (!notification.isRead) markRead.mutate(notification._id);
                    }}
                    className="flex w-full items-start gap-2 px-4 py-3 text-left hover:bg-muted/50"
                  >
                    <span
                      className={cn(
                        'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                        notification.isRead ? 'bg-transparent' : 'bg-accent',
                      )}
                      aria-hidden="true"
                    />
                    <div>
                      <p className={cn('text-sm', !notification.isRead && 'font-medium')}>{notification.message}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{formatRelativeTime(notification.createdAt)}</p>
                    </div>
                  </button>
                </li>
              ))
            )}
          </ul>

          <Link
            href="/account/notifications"
            onClick={() => setIsOpen(false)}
            className="block border-t border-border px-4 py-3 text-center text-sm font-medium text-accent hover:bg-muted/50"
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
