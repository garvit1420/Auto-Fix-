import { useState } from 'react'
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from '../../hooks/useNotifications'

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const { data: notifications } = useNotifications()
  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()
  const unreadCount = notifications?.filter((n) => !n.is_read).length ?? 0

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        className="border-ink/20 text-ink dark:text-cream relative flex h-9 w-9 items-center justify-center rounded-full border text-sm"
      >
        🔔
        {unreadCount > 0 && (
          <span className="bg-signal absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="rounded-btn dark:bg-charcoal absolute right-0 z-50 mt-2 w-80 bg-white p-2 shadow-card">
          <div className="flex items-center justify-between px-2 py-1">
            <span className="text-sm font-medium">Notifications</span>
            {unreadCount > 0 && (
              <button type="button" onClick={() => markAllRead.mutate()} className="text-slate text-xs hover:underline">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications?.length ? (
              notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => !n.is_read && markRead.mutate(n.id)}
                  className={`w-full rounded-btn px-2 py-2 text-left text-sm transition ${n.is_read ? 'opacity-60' : 'bg-cream dark:bg-ink'}`}
                >
                  <p className="font-medium">{n.title}</p>
                  {n.body && <p className="text-slate text-xs">{n.body}</p>}
                </button>
              ))
            ) : (
              <p className="text-slate px-2 py-4 text-center text-sm">No notifications yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
