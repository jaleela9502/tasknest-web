import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import * as attachmentsApi from '../api/attachments'
import * as commentsApi from '../api/comments'
import * as membershipsApi from '../api/memberships'
import * as projectsApi from '../api/projects'
import * as tasksApi from '../api/tasks'
import Alert from '../components/Alert'
import Badge from '../components/Badge'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import { useAuth } from '../context/AuthContext'
import { formatDate, formatDateTime } from '../utils/format'

export default function TaskDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [task, setTask] = useState(null)
  const [members, setMembers] = useState([])
  const [comments, setComments] = useState([])
  const [attachments, setAttachments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [commentBody, setCommentBody] = useState('')
  const [editingCommentId, setEditingCommentId] = useState(null)
  const [editingCommentBody, setEditingCommentBody] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const taskResult = await tasksApi.getTask(id)
      const taskData = taskResult.data
      setTask(taskData)
      setForm({
        title: taskData.title || '',
        description: taskData.description || '',
        status: taskData.status || 'todo',
        priority: taskData.priority || 'medium',
        due_date: taskData.due_date ? String(taskData.due_date).slice(0, 10) : '',
        assignee_id: taskData.assignee_id || '',
      })

      const projectResult = await projectsApi.getProject(taskData.project_id)
      if (projectResult.data?.workspace_id) {
        const membersResult = await membershipsApi.listMemberships(
          projectResult.data.workspace_id
        )
        setMembers(membersResult.data || [])
      }

      const [commentsResult, attachmentsResult] = await Promise.all([
        commentsApi.listComments(id),
        attachmentsApi.listAttachments(id),
      ])
      setComments(commentsResult.data || [])
      setAttachments(attachmentsResult.data || [])
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  async function handleSave(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(null)
    try {
      const payload = {
        ...form,
        assignee_id: form.assignee_id ? Number(form.assignee_id) : null,
        due_date: form.due_date || null,
      }
      const result = await tasksApi.updateTask(id, payload)
      setTask(result.data)
      setEditing(false)
      setSuccess(result.message || 'Task updated')
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this task?')) return
    setSubmitting(true)
    try {
      const projectId = task.project_id
      await tasksApi.deleteTask(id)
      navigate(`/projects/${projectId}`)
    } catch (err) {
      setError(err)
      setSubmitting(false)
    }
  }

  async function handleAddComment(e) {
    e.preventDefault()
    if (!commentBody.trim()) return
    setSubmitting(true)
    setError(null)
    try {
      await commentsApi.createComment(id, { body: commentBody })
      setCommentBody('')
      const result = await commentsApi.listComments(id)
      setComments(result.data || [])
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleUpdateComment(commentId) {
    setSubmitting(true)
    setError(null)
    try {
      await commentsApi.updateComment(commentId, { body: editingCommentBody })
      setEditingCommentId(null)
      setEditingCommentBody('')
      const result = await commentsApi.listComments(id)
      setComments(result.data || [])
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDeleteComment(commentId) {
    if (!window.confirm('Delete this comment?')) return
    setSubmitting(true)
    setError(null)
    try {
      await commentsApi.deleteComment(commentId)
      const result = await commentsApi.listComments(id)
      setComments(result.data || [])
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setSubmitting(true)
    setError(null)
    try {
      await attachmentsApi.createAttachment(id, file)
      const result = await attachmentsApi.listAttachments(id)
      setAttachments(result.data || [])
      setSuccess('File uploaded')
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
      e.target.value = ''
    }
  }

  async function handleDownload(attachment) {
    try {
      await attachmentsApi.downloadAttachment(
        attachment.id,
        attachment.filename || 'download'
      )
    } catch (err) {
      setError(err)
    }
  }

  async function handleDeleteAttachment(attachmentId) {
    if (!window.confirm('Delete this attachment?')) return
    setSubmitting(true)
    setError(null)
    try {
      await attachmentsApi.deleteAttachment(attachmentId)
      const result = await attachmentsApi.listAttachments(id)
      setAttachments(result.data || [])
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingState />
  if (!task) {
    return <Alert message={error?.message || 'Task not found'} errors={error?.errors} />
  }

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1>{task.title}</h1>
          <p>
            <Link to={`/projects/${task.project_id}`}>Back to project</Link>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Badge value={task.status} />
          <Badge value={task.priority} />
          <Button variant="secondary" onClick={() => setEditing((v) => !v)}>
            {editing ? 'Cancel' : 'Edit'}
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={submitting}>
            Delete
          </Button>
        </div>
      </div>

      <Alert type="success" message={success} />
      <Alert message={error?.message} errors={error?.errors} />

      {editing ? (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <form onSubmit={handleSave}>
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
                <label htmlFor="assignee_id">Assignee</label>
                <select
                  id="assignee_id"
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
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving…' : 'Save task'}
            </Button>
          </form>
        </div>
      ) : (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <p>{task.description || 'No description'}</p>
          <div className="list-item-meta">
            Due {formatDate(task.due_date)} · Assignee{' '}
            {task.assignee?.name || 'Unassigned'} · Created by{' '}
            {task.creator?.name || '—'}
          </div>
        </div>
      )}

      <div className="split">
        <section className="card">
          <div className="page-header" style={{ marginBottom: '1rem' }}>
            <h2>Comments</h2>
          </div>
          <form onSubmit={handleAddComment} style={{ marginBottom: '1rem' }}>
            <div className="form-group">
              <label htmlFor="comment">Add comment</label>
              <textarea
                id="comment"
                className="form-control"
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={submitting}>
              Post comment
            </Button>
          </form>

          {comments.length === 0 ? (
            <EmptyState title="No comments yet" />
          ) : (
            <div className="list">
              {comments.map((comment) => (
                <div key={comment.id} className="list-item" style={{ alignItems: 'flex-start' }}>
                  <div className="list-item-main" style={{ flex: 1 }}>
                    <strong>{comment.user?.name || 'User'}</strong>
                    <div className="list-item-meta">{formatDateTime(comment.created_at)}</div>
                    {editingCommentId === comment.id ? (
                      <div style={{ marginTop: '0.5rem' }}>
                        <textarea
                          className="form-control"
                          value={editingCommentBody}
                          onChange={(e) => setEditingCommentBody(e.target.value)}
                        />
                        <div className="list-item-actions" style={{ marginTop: '0.5rem' }}>
                          <Button
                            size="sm"
                            onClick={() => handleUpdateComment(comment.id)}
                            disabled={submitting}
                          >
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setEditingCommentId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p style={{ margin: '0.4rem 0 0' }}>{comment.body}</p>
                    )}
                  </div>
                  {comment.user_id === user?.id && editingCommentId !== comment.id && (
                    <div className="list-item-actions">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setEditingCommentId(comment.id)
                          setEditingCommentBody(comment.body)
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDeleteComment(comment.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="page-header" style={{ marginBottom: '1rem' }}>
            <h2>Attachments</h2>
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
              {submitting ? 'Uploading…' : 'Upload file'}
              <input type="file" onChange={handleUpload} disabled={submitting} hidden />
            </label>
          </div>

          {attachments.length === 0 ? (
            <EmptyState title="No attachments" description="Upload a file to this task." />
          ) : (
            <div className="list">
              {attachments.map((file) => (
                <div key={file.id} className="list-item">
                  <div className="list-item-main">
                    <strong>{file.filename}</strong>
                    <div className="list-item-meta">{formatDateTime(file.created_at)}</div>
                  </div>
                  <div className="list-item-actions">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleDownload(file)}
                    >
                      Download
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDeleteAttachment(file.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
