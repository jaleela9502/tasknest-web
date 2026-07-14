import api, { unwrap } from './client'

export function listMemberships(workspaceId, params = {}) {
  return unwrap(api.get(`/workspaces/${workspaceId}/memberships`, { params }))
}

export function updateMembership(workspaceId, id, payload) {
  return unwrap(api.patch(`/workspaces/${workspaceId}/memberships/${id}`, payload))
}

export function deleteMembership(workspaceId, id) {
  return unwrap(api.delete(`/workspaces/${workspaceId}/memberships/${id}`))
}
