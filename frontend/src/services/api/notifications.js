import apiClient from './client'

export const listNotifications = () =>
  apiClient.get('/notifications/').then((r) => r.data.results ?? r.data)

export const markNotificationRead = (id) => apiClient.patch(`/notifications/${id}/read/`).then((r) => r.data)

export const markAllNotificationsRead = () =>
  apiClient.patch('/notifications/mark-all-read/').then((r) => r.data)
