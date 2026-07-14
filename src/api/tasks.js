import api, { unwrap } from './client'

export function listTasks(projectId, params = {}) {
  return unwrap(api.get(`/projects/${projectId}/tasks`, { params }))
}

export function createTask(projectId, payload) {
  return unwrap(api.post(`/projects/${projectId}/tasks`, payload))
}

export function getTask(id) {
  return unwrap(api.get(`/tasks/${id}`))
}

export function updateTask(id, payload) {
  return unwrap(api.patch(`/tasks/${id}`, payload))
}

export function deleteTask(id) {
  return unwrap(api.delete(`/tasks/${id}`))
}
