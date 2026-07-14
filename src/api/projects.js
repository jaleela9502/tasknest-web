import api, { unwrap } from './client'

export function listProjects(workspaceId, params = {}) {
  return unwrap(api.get(`/workspaces/${workspaceId}/projects`, { params }))
}

export function createProject(workspaceId, payload) {
  return unwrap(api.post(`/workspaces/${workspaceId}/projects`, payload))
}

export function getProject(id) {
  return unwrap(api.get(`/projects/${id}`))
}

export function updateProject(id, payload) {
  return unwrap(api.patch(`/projects/${id}`, payload))
}

export function deleteProject(id) {
  return unwrap(api.delete(`/projects/${id}`))
}

export function archiveProject(id) {
  return unwrap(api.post(`/projects/${id}/archive`))
}

export function restoreProject(id) {
  return unwrap(api.post(`/projects/${id}/restore`))
}
