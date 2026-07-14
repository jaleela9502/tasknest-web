import api, { unwrap } from './client'

export function getProfile() {
  return unwrap(api.get('/profile'))
}

export function updateProfile(payload) {
  return unwrap(api.patch('/profile', payload))
}

export function uploadAvatar(file) {
  const formData = new FormData()
  formData.append('avatar', file)
  return unwrap(api.post('/profile/avatar', formData))
}
