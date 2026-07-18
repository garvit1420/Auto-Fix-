import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import useWebSocket from '../hooks/useWebSocket'
import { useToast } from '../context/ToastContext'

/**
 * Mounted once near the app root. Keeps the notification bell's unread count
 * live and surfaces a toast for brand-new notifications, regardless of which
 * page the user is currently on.
 */
export default function NotificationSocketBridge() {
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated)
  const queryClient = useQueryClient()
  const { push } = useToast()

  const handleMessage = useCallback(
    (event) => {
      if (event.type !== 'notification.new') return
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      if (event.notification.notification_type === 'NEW_REQUEST') {
        queryClient.invalidateQueries({ queryKey: ['bookings', 'incoming'] })
      }
      if (event.notification.notification_type === 'BOOKING_STATUS') {
        queryClient.invalidateQueries({ queryKey: ['bookings'] })
      }
      push({ title: event.notification.title, message: event.notification.body, tone: 'info' })
    },
    [queryClient, push],
  )

  useWebSocket('/ws/notifications/', { onMessage: handleMessage, enabled: isAuthenticated })
  return null
}
