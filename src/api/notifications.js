import api, { unwrap } from './client'

export function listNotifications(params = {}) {
  return unwrap(api.get('/notifications', { params }))
}

export function markNotificationRead(id) {
  return unwrap(api.patch(`/notifications/${id}`))
}

export function markAllNotificationsRead() {
  return unwrap(api.post('/notifications/mark_all_read'))
}
