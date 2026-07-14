import api, { unwrap } from './client'

export function listWorkspaces(params = {}) {
  return unwrap(api.get('/workspaces', { params }))
}

export function getWorkspace(id) {
  return unwrap(api.get(`/workspaces/${id}`))
}

export function createWorkspace(payload) {
  return unwrap(api.post('/workspaces', payload))
}

export function updateWorkspace(id, payload) {
  return unwrap(api.patch(`/workspaces/${id}`, payload))
}

export function deleteWorkspace(id) {
  return unwrap(api.delete(`/workspaces/${id}`))
}

export function inviteToWorkspace(id, payload) {
  return unwrap(api.post(`/workspaces/${id}/invite`, payload))
}
