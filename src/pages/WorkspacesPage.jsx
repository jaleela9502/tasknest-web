import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import * as workspacesApi from '../api/workspaces'
import Alert from '../components/Alert'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import Modal from '../components/Modal'
import { useWorkspace } from '../context/WorkspaceContext'

export default function WorkspacesPage() {
  const { refreshWorkspaces, selectWorkspace } = useWorkspace()
  const [workspaces, setWorkspaces] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [submitting, setSubmitting] = useState(false)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const result = await workspacesApi.listWorkspaces()
      setWorkspaces(result.data || [])
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleCreate(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const result = await workspacesApi.createWorkspace(form)
      setShowCreate(false)
      setForm({ name: '', description: '' })
      await refreshWorkspaces()
      selectWorkspace(result.data.id)
      await load()
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1>Workspaces</h1>
          <p>Create and open team workspaces.</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>New workspace</Button>
      </div>

      <Alert message={error?.message} errors={error?.errors} />

      {loading && <LoadingState />}

      {!loading && workspaces.length === 0 && (
        <EmptyState
          title="No workspaces yet"
          description="Create a workspace to start adding projects."
          action={<Button onClick={() => setShowCreate(true)}>Create workspace</Button>}
        />
      )}

      {!loading && workspaces.length > 0 && (
        <div className="list">
          {workspaces.map((ws) => (
            <div key={ws.id} className="list-item">
              <div className="list-item-main">
                <Link to={`/workspaces/${ws.id}`} onClick={() => selectWorkspace(ws.id)}>
                  {ws.name}
                </Link>
                <div className="list-item-meta">{ws.description || 'No description'}</div>
              </div>
              <div className="list-item-actions">
                <Link className="btn btn-secondary btn-sm" to={`/workspaces/${ws.id}/projects`}>
                  Projects
                </Link>
                <Link className="btn btn-secondary btn-sm" to={`/workspaces/${ws.id}/members`}>
                  Members
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <Modal
          title="Create workspace"
          onClose={() => setShowCreate(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setShowCreate(false)}>
                Cancel
              </Button>
              <Button type="submit" form="create-workspace" disabled={submitting}>
                {submitting ? 'Creating…' : 'Create'}
              </Button>
            </>
          }
        >
          <form id="create-workspace" onSubmit={handleCreate}>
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
          </form>
        </Modal>
      )}
    </div>
  )
}
