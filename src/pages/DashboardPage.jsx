import { useEffect, useState } from 'react'
import * as dashboardApi from '../api/dashboard'
import Alert from '../components/Alert'
import LoadingState from '../components/LoadingState'
import { useWorkspace } from '../context/WorkspaceContext'

export default function DashboardPage() {
  const { activeWorkspaceId, activeWorkspace } = useWorkspace()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const params = {}
        if (activeWorkspaceId) params.workspace_id = activeWorkspaceId
        const result = await dashboardApi.getDashboard(params)
        if (!cancelled) setStats(result.data)
      } catch (err) {
        if (!cancelled) setError(err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [activeWorkspaceId])

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>
            {activeWorkspace
              ? `Stats for ${activeWorkspace.name}`
              : 'Stats across your tasks'}
          </p>
        </div>
      </div>

      <Alert message={error?.message} errors={error?.errors} />

      {loading && <LoadingState />}

      {!loading && stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="label">Total tasks</div>
            <div className="value">{stats.total_tasks}</div>
          </div>
          <div className="stat-card">
            <div className="label">Completed</div>
            <div className="value">{stats.completed}</div>
          </div>
          <div className="stat-card">
            <div className="label">Pending</div>
            <div className="value">{stats.pending}</div>
          </div>
          <div className="stat-card">
            <div className="label">Overdue</div>
            <div className="value">{stats.overdue}</div>
          </div>
        </div>
      )}
    </div>
  )
}
