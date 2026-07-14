import api, { unwrap } from './client'

export function login(credentials) {
  return unwrap(api.post('/auth/login', credentials))
}

export function register(payload) {
  return unwrap(api.post('/auth/register', payload))
}

export function logout() {
  return unwrap(api.delete('/auth/logout'))
}

export function forgotPassword(payload) {
  return unwrap(api.post('/auth/forgot_password', payload))
}

export function resetPassword(payload) {
  return unwrap(api.post('/auth/reset_password', payload))
}
