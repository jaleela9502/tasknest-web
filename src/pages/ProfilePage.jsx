import { useEffect, useState } from 'react'
import * as profileApi from '../api/profile'
import Alert from '../components/Alert'
import Button from '../components/Button'
import LoadingState from '../components/LoadingState'
import { useAuth } from '../context/AuthContext'
import { initials } from '../utils/format'
import { resolveMediaUrl } from '../utils/media'

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  })
  const [avatarUrl, setAvatarUrl] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await profileApi.getProfile()
        if (cancelled) return
        const profile = result.data
        setForm({
          name: profile.name || '',
          email: profile.email || '',
          password: '',
          password_confirmation: '',
        })
        setAvatarUrl(resolveMediaUrl(profile.avatar_url))
        updateUser(profile)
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
  }, [updateUser])

  function update(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSuccess(null)
    try {
      const payload = {
        name: form.name,
        email: form.email,
      }
      if (form.password) {
        payload.password = form.password
        payload.password_confirmation = form.password_confirmation
      }
      const result = await profileApi.updateProfile(payload)
      updateUser(result.data)
      setAvatarUrl(resolveMediaUrl(result.data.avatar_url))
      setForm((prev) => ({ ...prev, password: '', password_confirmation: '' }))
      setSuccess(result.message || 'Profile updated')
    } catch (err) {
      setError(err)
    } finally {
      setSaving(false)
    }
  }

  async function handleAvatar(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError(null)
    setSuccess(null)
    try {
      const result = await profileApi.uploadAvatar(file)
      updateUser(result.data)
      setAvatarUrl(resolveMediaUrl(result.data.avatar_url))
      setSuccess(result.message || 'Avatar updated')
    } catch (err) {
      setError(err)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  if (loading) return <LoadingState />

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1>Profile</h1>
          <p>Update your account details and avatar.</p>
        </div>
      </div>

      <Alert type="success" message={success} />
      <Alert message={error?.message} errors={error?.errors} />

      <div className="card">
        <div className="profile-header">
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className="avatar avatar-lg" />
          ) : (
            <div className="avatar avatar-lg">{initials(form.name || user?.name)}</div>
          )}
          <div>
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
              {uploading ? 'Uploading…' : 'Upload avatar'}
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatar}
                disabled={uploading}
                hidden
              />
            </label>
            <p className="muted" style={{ marginTop: '0.5rem', marginBottom: 0 }}>
              JPEG, PNG, or GIF via multipart field <code>avatar</code>
            </p>
          </div>
        </div>

        <form onSubmit={handleSave}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                className="form-control"
                value={form.name}
                onChange={update('name')}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                className="form-control"
                type="email"
                value={form.email}
                onChange={update('email')}
                required
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password">New password</label>
              <input
                id="password"
                className="form-control"
                type="password"
                value={form.password}
                onChange={update('password')}
                autoComplete="new-password"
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
                autoComplete="new-password"
              />
            </div>
          </div>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </form>
      </div>
    </div>
  )
}
