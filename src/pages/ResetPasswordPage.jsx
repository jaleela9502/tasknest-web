import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import * as authApi from '../api/auth'
import Alert from '../components/Alert'
import Button from '../components/Button'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    token: '',
    password: '',
    password_confirmation: '',
  })
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  function update(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setSubmitting(true)
    try {
      const result = await authApi.resetPassword(form)
      setSuccess(result.message)
      setTimeout(() => navigate('/login'), 1200)
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-layout">
      <div className="auth-card">
        <div className="brand">TaskNest</div>
        <h1>Reset password</h1>
        <p className="subtitle">Enter the token from the server logs and a new password.</p>
        <Alert type="success" message={success} />
        <Alert message={error?.message} errors={error?.errors} />
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="token">Reset token</label>
            <input
              id="token"
              className="form-control"
              value={form.token}
              onChange={update('token')}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">New password</label>
            <input
              id="password"
              className="form-control"
              type="password"
              value={form.password}
              onChange={update('password')}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password_confirmation">Confirm password</label>
            <input
              id="password_confirmation"
              className="form-control"
              type="password"
              value={form.password_confirmation}
              onChange={update('password_confirmation')}
              required
            />
          </div>
          <Button type="submit" disabled={submitting} style={{ width: '100%' }}>
            {submitting ? 'Resetting…' : 'Reset password'}
          </Button>
        </form>
        <div className="auth-footer">
          <Link to="/login">Back to sign in</Link>
        </div>
      </div>
    </div>
  )
}
