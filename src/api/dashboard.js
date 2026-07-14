import api, { unwrap } from './client'

export function getDashboard(params = {}) {
  return unwrap(api.get('/dashboard', { params }))
}
