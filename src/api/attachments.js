import api, { unwrap } from './client'

export function listAttachments(taskId, params = {}) {
  return unwrap(api.get(`/tasks/${taskId}/attachments`, { params }))
}

export function createAttachment(taskId, file) {
  const formData = new FormData()
  formData.append('file', file)
  return unwrap(api.post(`/tasks/${taskId}/attachments`, formData))
}

export async function downloadAttachment(id, filename = 'download') {
  const response = await api.get(`/attachments/${id}/download`, {
    responseType: 'blob',
  })
  const url = window.URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}

export function deleteAttachment(id) {
  return unwrap(api.delete(`/attachments/${id}`))
}
