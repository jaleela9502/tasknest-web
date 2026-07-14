import { useCallback, useEffect, useState } from 'react'
import * as notificationsApi from '../api/notifications'
import Alert from '../components/Alert'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import { formatDateTime } from '../utils/format'

export default function NotificationsPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [unreadOnly, setUnreadOnly] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = unreadOnly ? { unread: true } : {}
      const result = await notificationsApi.listNotifications(params)
      setItems(result.data || [])
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [unreadOnly])

  useEffect(() => {
    load()
  }, [load])

  async function markRead(id) {
    try {
      await notificationsApi.markNotificationRead(id)
      await load()
    } catch (err) {
      setError(err)
    }
  }

  async function markAll() {
    try {
      await notificationsApi.markAllNotificationsRead()
      await load()
    } catch (err) {
      setError(err)
    }
  }

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1>Notifications</h1>
          <p>Stay on top of assignments and updates.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <input
              type="checkbox"
              checked={unreadOnly}
              onChange={(e) => setUnreadOnly(e.target.checked)}
            />
            Unread only
          </label>
          <Button variant="secondary" onClick={markAll}>
            Mark all read
          </Button>
        </div>
      </div>

      <Alert message={error?.message} errors={error?.errors} />

      {loading && <LoadingState />}

      {!loading && items.length === 0 && (
        <EmptyState title="No notifications" description="You're all caught up." />
      )}

      {!loading && items.length > 0 && (
        <div className="list">
          {items.map((n) => (
            <div key={n.id} className={`list-item ${n.read ? '' : 'unread'}`}>
              <div className="list-item-main">
                <strong>{n.title}</strong>
                <div className="list-item-meta">{n.body}</div>
                <div className="list-item-meta">{formatDateTime(n.created_at)}</div>
              </div>
              <div className="list-item-actions">
                {!n.read && (
                  <Button size="sm" variant="secondary" onClick={() => markRead(n.id)}>
                    Mark read
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
