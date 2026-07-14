import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import * as membershipsApi from '../api/memberships'
import * as workspacesApi from '../api/workspaces'
import Alert from '../components/Alert'
import Button from '../components/Button'
import LoadingState from '../components/LoadingState'
import Modal from '../components/Modal'
import { useAuth } from '../context/AuthContext'
import { useWorkspace } from '../context/WorkspaceContext'

export default function WorkspaceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { refreshWorkspaces, selectWorkspace } = useWorkspace()
  const [workspace, setWorkspace] = useState(null)
  const [memberships, setMemberships] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'member' })
  const [submitting, setSubmitting] = useState(false)

  const myMembership = memberships.find((m) => m.user_id === user?.id)
  const isOwner = myMembership?.role === 'owner'
  const isAdmin = myMembership?.role === 'admin' || isOwner

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [wsResult, membersResult] = await Promise.all([
        workspacesApi.getWorkspace(id),
        membershipsApi.listMemberships(id),
      ])
      setWorkspace(wsResult.data)
      setForm({
        name: wsResult.data.name || '',
        description: wsResult.data.description || '',
      })
      setMemberships(membersResult.data || [])
      selectWorkspace(Number(id))
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [id, selectWorkspace])

  useEffect(() => {
    load()
  }, [load])

  async function handleSave(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(null)
    try {
      const result = await workspacesApi.updateWorkspace(id, form)
      setWorkspace(result.data)
      setEditing(false)
      setSuccess(result.message || 'Workspace updated')
      await refreshWorkspaces()
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this workspace? This cannot be undone.')) return
    setSubmitting(true)
    setError(null)
    try {
      await workspacesApi.deleteWorkspace(id)
      await refreshWorkspaces()
      navigate('/workspaces')
    } catch (err) {
      setError(err)
      setSubmitting(false)
    }
  }

  async function handleInvite(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(null)
    try {
      await workspacesApi.inviteToWorkspace(id, inviteForm)
      setInviteOpen(false)
      setInviteForm({ email: '', role: 'member' })
      setSuccess('Invitation sent')
      await load()
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingState />
  if (!workspace && error) {
    return <Alert message={error.message} errors={error.errors} />
  }
  if (!workspace) return null

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1>{workspace.name}</h1>
          <p>{workspace.description || 'No description'}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Link className="btn btn-secondary" to={`/workspaces/${id}/projects`}>
            Projects
          </Link>
          <Link className="btn btn-secondary" to={`/workspaces/${id}/members`}>
            Members
          </Link>
          {isAdmin && (
            <Button variant="secondary" onClick={() => setInviteOpen(true)}>
              Invite
            </Button>
          )}
          {isAdmin && (
            <Button variant="secondary" onClick={() => setEditing((v) => !v)}>
              {editing ? 'Cancel edit' : 'Edit'}
            </Button>
          )}
          {isOwner && (
            <Button variant="danger" onClick={handleDelete} disabled={submitting}>
              Delete
            </Button>
          )}
        </div>
      </div>

      <Alert type="success" message={success} />
      <Alert message={error?.message} errors={error?.errors} />

      {editing && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                className="form-control"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                className="form-control"
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving…' : 'Save'}
            </Button>
          </form>
        </div>
      )}

      <div className="card">
        <h3>Your role</h3>
        <p className="muted" style={{ marginBottom: 0 }}>
          {myMembership ? myMembership.role : 'Unknown'}
        </p>
      </div>

      {inviteOpen && (
        <Modal
          title="Invite member"
          onClose={() => setInviteOpen(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setInviteOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" form="invite-form" disabled={submitting}>
                {submitting ? 'Inviting…' : 'Invite'}
              </Button>
            </>
          }
        >
          <form id="invite-form" onSubmit={handleInvite}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="form-control"
                value={inviteForm.email}
                onChange={(e) => setInviteForm((p) => ({ ...p, email: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="role">Role</label>
              <select
                id="role"
                className="form-control"
                value={inviteForm.role}
                onChange={(e) => setInviteForm((p) => ({ ...p, role: e.target.value }))}
              >
                <option value="member">member</option>
                <option value="admin">admin</option>
              </select>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
