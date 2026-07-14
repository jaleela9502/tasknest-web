import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import * as membershipsApi from '../api/memberships'
import * as projectsApi from '../api/projects'
import * as tasksApi from '../api/tasks'
import Alert from '../components/Alert'
import Badge from '../components/Badge'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import Modal from '../components/Modal'
import Pagination from '../components/Pagination'
import { formatDate } from '../utils/format'

const EMPTY_TASK = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  due_date: '',
  assignee_id: '',
}

export default function ProjectDetailPage() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [meta, setMeta] = useState(null)
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState({
    q: '',
    status: '',
    priority: '',
    assignee_id: '',
    sort: 'created_at',
    direction: 'desc',
    page: 1,
    per_page: 10,
  })
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState(EMPTY_TASK)
  const [submitting, setSubmitting] = useState(false)
  const [editingProject, setEditingProject] = useState(false)
  const [projectForm, setProjectForm] = useState({ name: '', description: '' })

  const loadProject = useCallback(async () => {
    const result = await projectsApi.getProject(id)
    setProject(result.data)
    setProjectForm({
      name: result.data.name || '',
      description: result.data.description || '',
    })
    if (result.data.workspace_id) {
      const membersResult = await membershipsApi.listMemberships(result.data.workspace_id)
      setMembers(membersResult.data || [])
    }
  }, [id])

  const loadTasks = useCallback(async () => {
    const params = { ...filters }
    Object.keys(params).forEach((key) => {
      if (params[key] === '' || params[key] == null) delete params[key]
    })
    const result = await tasksApi.listTasks(id, params)
    setTasks(result.data || [])
    setMeta(result.meta || null)
  }, [id, filters])

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        await loadProject()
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
  }, [loadProject])

  useEffect(() => {
    let cancelled = false
    async function refreshTasks() {
      if (!project) return
      setError(null)
      try {
        await loadTasks()
      } catch (err) {
        if (!cancelled) setError(err)
      }
    }
    refreshTasks()
    return () => {
      cancelled = true
    }
  }, [project, loadTasks])

  function setFilter(field, value) {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
      page: field === 'page' ? value : 1,
    }))
  }

  async function handleCreateTask(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const payload = {
        ...form,
        assignee_id: form.assignee_id ? Number(form.assignee_id) : null,
        due_date: form.due_date || null,
      }
      await tasksApi.createTask(id, payload)
      setShowCreate(false)
      setForm(EMPTY_TASK)
      await loadTasks()
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSaveProject(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const result = await projectsApi.updateProject(id, projectForm)
      setProject(result.data)
      setEditingProject(false)
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingState />

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1>{project?.name || 'Project'}</h1>
          <p>
            {project?.workspace_id && (
              <Link to={`/workspaces/${project.workspace_id}/projects`}>Back to projects</Link>
            )}
            {project?.archived ? ' · Archived' : ''}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={() => setEditingProject((v) => !v)}>
            {editingProject ? 'Cancel' : 'Edit project'}
          </Button>
          <Button onClick={() => setShowCreate(true)}>New task</Button>
        </div>
      </div>

      <Alert message={error?.message} errors={error?.errors} />

      {editingProject && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <form onSubmit={handleSaveProject}>
            <div className="form-group">
              <label htmlFor="project-name">Name</label>
              <input
                id="project-name"
                className="form-control"
                value={projectForm.name}
                onChange={(e) => setProjectForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="project-description">Description</label>
              <textarea
                id="project-description"
                className="form-control"
                value={projectForm.description}
                onChange={(e) =>
                  setProjectForm((p) => ({ ...p, description: e.target.value }))
                }
              />
            </div>
            <Button type="submit" disabled={submitting}>
              Save project
            </Button>
          </form>
        </div>
      )}

      <div className="filters">
        <div className="form-group grow">
          <label htmlFor="q">Search</label>
          <input
            id="q"
            className="form-control"
            value={filters.q}
            onChange={(e) => setFilter('q', e.target.value)}
            placeholder="Search tasks"
          />
        </div>
        <div className="form-group">
          <label htmlFor="status">Status</label>
          <select
            id="status"
            className="form-control"
            value={filters.status}
            onChange={(e) => setFilter('status', e.target.value)}
          >
            <option value="">All</option>
            <option value="todo">todo</option>
            <option value="in_progress">in_progress</option>
            <option value="review">review</option>
            <option value="done">done</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="priority">Priority</label>
          <select
            id="priority"
            className="form-control"
            value={filters.priority}
            onChange={(e) => setFilter('priority', e.target.value)}
          >
            <option value="">All</option>
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="assignee_id">Assignee</label>
          <select
            id="assignee_id"
            className="form-control"
            value={filters.assignee_id}
            onChange={(e) => setFilter('assignee_id', e.target.value)}
          >
            <option value="">All</option>
            {members.map((m) => (
              <option key={m.user_id} value={m.user_id}>
                {m.user?.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="sort">Sort</label>
          <select
            id="sort"
            className="form-control"
            value={filters.sort}
            onChange={(e) => setFilter('sort', e.target.value)}
          >
            <option value="created_at">created_at</option>
            <option value="title">title</option>
            <option value="status">status</option>
            <option value="priority">priority</option>
            <option value="due_date">due_date</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="direction">Direction</label>
          <select
            id="direction"
            className="form-control"
            value={filters.direction}
            onChange={(e) => setFilter('direction', e.target.value)}
          >
            <option value="asc">asc</option>
            <option value="desc">desc</option>
          </select>
        </div>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks found"
          description="Adjust filters or create a new task."
          action={<Button onClick={() => setShowCreate(true)}>Create task</Button>}
        />
      ) : (
        <>
          <div className="list">
            {tasks.map((task) => (
              <div key={task.id} className="list-item">
                <div className="list-item-main">
                  <Link to={`/tasks/${task.id}`}>{task.title}</Link>
                  <div className="list-item-meta">
                    Due {formatDate(task.due_date)}
                    {task.assignee ? ` · ${task.assignee.name}` : ' · Unassigned'}
                  </div>
                </div>
                <div className="list-item-actions">
                  <Badge value={task.status} />
                  <Badge value={task.priority} />
                </div>
              </div>
            ))}
          </div>
          <Pagination meta={meta} onPageChange={(page) => setFilter('page', page)} />
        </>
      )}

      {showCreate && (
        <Modal
          title="Create task"
          onClose={() => setShowCreate(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setShowCreate(false)}>
                Cancel
              </Button>
              <Button type="submit" form="create-task" disabled={submitting}>
                {submitting ? 'Creating…' : 'Create'}
              </Button>
            </>
          }
        >
          <form id="create-task" onSubmit={handleCreateTask}>
            <div className="form-group">
              <label htmlFor="title">Title</label>
              <input
                id="title"
                className="form-control"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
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
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  className="form-control"
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                >
                  <option value="todo">todo</option>
                  <option value="in_progress">in_progress</option>
                  <option value="review">review</option>
                  <option value="done">done</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="priority">Priority</label>
                <select
                  id="priority"
                  className="form-control"
                  value={form.priority}
                  onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
                >
                  <option value="low">low</option>
                  <option value="medium">medium</option>
                  <option value="high">high</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="due_date">Due date</label>
                <input
                  id="due_date"
                  type="date"
                  className="form-control"
                  value={form.due_date}
                  onChange={(e) => setForm((p) => ({ ...p, due_date: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label htmlFor="assignee">Assignee</label>
                <select
                  id="assignee"
                  className="form-control"
                  value={form.assignee_id}
                  onChange={(e) => setForm((p) => ({ ...p, assignee_id: e.target.value }))}
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.user_id} value={m.user_id}>
                      {m.user?.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
