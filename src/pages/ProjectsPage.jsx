import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import * as projectsApi from '../api/projects'
import Alert from '../components/Alert'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import Modal from '../components/Modal'
import { useWorkspace } from '../context/WorkspaceContext'

export default function ProjectsPage() {
  const { id: workspaceId } = useParams()
  const { selectWorkspace } = useWorkspace()
  const [projects, setProjects] = useState([])
  const [showArchived, setShowArchived] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [submitting, setSubmitting] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      selectWorkspace(Number(workspaceId))
      const params = showArchived ? { archived: true } : {}
      const result = await projectsApi.listProjects(workspaceId, params)
      setProjects(result.data || [])
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [workspaceId, showArchived, selectWorkspace])

  useEffect(() => {
    load()
  }, [load])

  async function handleCreate(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await projectsApi.createProject(workspaceId, form)
      setShowCreate(false)
      setForm({ name: '', description: '' })
      await load()
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleArchive(project) {
    setBusyId(project.id)
    setError(null)
    try {
      await projectsApi.archiveProject(project.id)
      await load()
    } catch (err) {
      setError(err)
    } finally {
      setBusyId(null)
    }
  }

  async function handleRestore(project) {
    setBusyId(project.id)
    setError(null)
    try {
      await projectsApi.restoreProject(project.id)
      await load()
    } catch (err) {
      setError(err)
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(project) {
    if (!window.confirm(`Delete project "${project.name}"?`)) return
    setBusyId(project.id)
    setError(null)
    try {
      await projectsApi.deleteProject(project.id)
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
          <h1>Projects</h1>
          <p>
            <Link to={`/workspaces/${workspaceId}`}>Back to workspace</Link>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
            />
            Show archived
          </label>
          {!showArchived && (
            <Button onClick={() => setShowCreate(true)}>New project</Button>
          )}
        </div>
      </div>

      <Alert message={error?.message} errors={error?.errors} />

      {loading && <LoadingState />}

      {!loading && projects.length === 0 && (
        <EmptyState
          title={showArchived ? 'No archived projects' : 'No projects yet'}
          description={
            showArchived
              ? 'Archived projects will appear here.'
              : 'Create a project to start tracking tasks.'
          }
          action={
            !showArchived && (
              <Button onClick={() => setShowCreate(true)}>Create project</Button>
            )
          }
        />
      )}

      {!loading && projects.length > 0 && (
        <div className="list">
          {projects.map((project) => (
            <div key={project.id} className="list-item">
              <div className="list-item-main">
                <Link to={`/projects/${project.id}`}>{project.name}</Link>
                <div className="list-item-meta">
                  {project.description || 'No description'}
                  {project.archived ? ' · Archived' : ''}
                </div>
              </div>
              <div className="list-item-actions">
                {project.archived ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={busyId === project.id}
                    onClick={() => handleRestore(project)}
                  >
                    Restore
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={busyId === project.id}
                    onClick={() => handleArchive(project)}
                  >
                    Archive
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="danger"
                  disabled={busyId === project.id}
                  onClick={() => handleDelete(project)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <Modal
          title="Create project"
          onClose={() => setShowCreate(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setShowCreate(false)}>
                Cancel
              </Button>
              <Button type="submit" form="create-project" disabled={submitting}>
                {submitting ? 'Creating…' : 'Create'}
              </Button>
            </>
          }
        >
          <form id="create-project" onSubmit={handleCreate}>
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
