import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import * as membershipsApi from '../api/memberships'
import Alert from '../components/Alert'
import Badge from '../components/Badge'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import { useAuth } from '../context/AuthContext'

export default function MembersPage() {
  const { id: workspaceId } = useParams()
  const { user } = useAuth()
  const [memberships, setMemberships] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const myMembership = memberships.find((m) => m.user_id === user?.id)
  const isAdmin = myMembership?.role === 'admin' || myMembership?.role === 'owner'

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await membershipsApi.listMemberships(workspaceId)
      setMemberships(result.data || [])
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [workspaceId])

  useEffect(() => {
    load()
  }, [load])

  async function changeRole(membership, role) {
    setBusyId(membership.id)
    setError(null)
    try {
      await membershipsApi.updateMembership(workspaceId, membership.id, { role })
      await load()
    } catch (err) {
      setError(err)
    } finally {
      setBusyId(null)
    }
  }

  async function removeMember(membership) {
    if (!window.confirm(`Remove ${membership.user?.name || 'member'}?`)) return
    setBusyId(membership.id)
    setError(null)
    try {
      await membershipsApi.deleteMembership(workspaceId, membership.id)
      await load()
    } catch (err) {
      setError(err)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1>Members</h1>
          <p>
            <Link to={`/workspaces/${workspaceId}`}>Back to workspace</Link>
          </p>
        </div>
      </div>

      <Alert message={error?.message} errors={error?.errors} />

      {loading && <LoadingState />}

      {!loading && memberships.length === 0 && (
        <EmptyState title="No members" description="Invite someone from the workspace page." />
      )}

      {!loading && memberships.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {memberships.map((m) => (
              <tr key={m.id}>
                <td>{m.user?.name}</td>
                <td>{m.user?.email}</td>
                <td>
                  <Badge value={m.role} />
                </td>
                <td>
                  {isAdmin && m.role !== 'owner' && (
                    <div className="list-item-actions">
                      <select
                        className="form-control"
                        style={{ width: 'auto' }}
                        value={m.role}
                        disabled={busyId === m.id}
                        onChange={(e) => changeRole(m, e.target.value)}
                      >
                        <option value="member">member</option>
                        <option value="admin">admin</option>
                      </select>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={busyId === m.id}
                        onClick={() => removeMember(m)}
                      >
                        Remove
                      </Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
