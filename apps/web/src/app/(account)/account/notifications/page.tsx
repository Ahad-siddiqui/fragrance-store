'use client';

// Notification history — client component (per-user data, no SEO value).
// Pagination via simple page state; page count comes from the API's meta
// envelope (mirrors apps/web/src/app/(account)/account/orders/page.tsx).
import { useState } from 'react';
import { BellOff, Loader2 } from 'lucide-react';
import { useMarkRead, useMyNotifications } from '@/features/notifications/hooks';
import { cn, formatDate } from '@/lib/utils';

export default function AccountNotificationsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useMyNotifications(page);
  const markRead = useMarkRead();

  const notifications = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div>
      <h1 className="mb-6 font-serif text-2xl">Notifications</h1>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-muted-foreground" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-muted-foreground">
          <BellOff size={32} />
          <p>You have no notifications yet.</p>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {notifications.map((notification) => (
              <li key={notification._id}>
                <button
                  type="button"
                  onClick={() => {
                    if (!notification.isRead) markRead.mutate(notification._id);
                  }}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-md border border-border p-4 text-left transition hover:border-primary',
                    !notification.isRead && 'bg-muted/40',
                  )}
                >
                  <span
                    className={cn(
                      'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                      notification.isRead ? 'bg-transparent' : 'bg-accent',
                    )}
                    aria-hidden="true"
                  />
                  <div className="flex-1">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{notification.type}</p>
                    <p className={cn('mt-1 text-sm', !notification.isRead && 'font-medium')}>{notification.message}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{formatDate(notification.createdAt)}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>

          {meta && meta.total > meta.limit && (
            <div className="mt-6 flex items-center justify-center gap-3 text-sm">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-md border border-border px-3 py-1.5 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-muted-foreground">
                Page {page} of {Math.ceil(meta.total / meta.limit)}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= Math.ceil(meta.total / meta.limit)}
                className="rounded-md border border-border px-3 py-1.5 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
