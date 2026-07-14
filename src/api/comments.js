import api, { unwrap } from './client'

export function listComments(taskId, params = {}) {
  return unwrap(api.get(`/tasks/${taskId}/comments`, { params }))
}

export function createComment(taskId, payload) {
  return unwrap(api.post(`/tasks/${taskId}/comments`, payload))
}

export function getComment(id) {
  return unwrap(api.get(`/comments/${id}`))
}

export function updateComment(id, payload) {
  return unwrap(api.patch(`/comments/${id}`, payload))
}

export function deleteComment(id) {
  return unwrap(api.delete(`/comments/${id}`))
}
