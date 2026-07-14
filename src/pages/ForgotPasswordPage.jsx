import { useState } from 'react'
import { Link } from 'react-router-dom'
import * as authApi from '../api/auth'
import Alert from '../components/Alert'
import Button from '../components/Button'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setSubmitting(true)
    try {
      const result = await authApi.forgotPassword({ email })
      setSuccess(result.message)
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
        <h1>Forgot password</h1>
        <p className="subtitle">We will generate a reset token if the email exists.</p>
        <Alert type="success" message={success} />
        <Alert message={error?.message} errors={error?.errors} />
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              className="form-control"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <Button type="submit" disabled={submitting} style={{ width: '100%' }}>
            {submitting ? 'Submitting…' : 'Send reset instructions'}
          </Button>
        </form>
        <div className="auth-footer">
          <Link to="/reset-password">Have a token? Reset password</Link>
          <div>
            <Link to="/login">Back to sign in</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
