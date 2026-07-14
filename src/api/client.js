import axios from 'axios'

const TOKEN_KEY = 'tasknest_token'
const USER_KEY = 'tasknest_user'

export const storage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token) => localStorage.setItem(TOKEN_KEY, token),
  removeToken: () => localStorage.removeItem(TOKEN_KEY),
  getUser: () => {
    const raw = localStorage.getItem(USER_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  },
  setUser: (user) => localStorage.setItem(USER_KEY, JSON.stringify(user)),
  removeUser: () => localStorage.removeItem(USER_KEY),
  clearAuth: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },
}

const api = axios.create({
  baseURL: 'http://localhost:3000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = storage.getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }
  return config
})

let onUnauthorized = null

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    const isAuthEndpoint =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/forgot_password') ||
      url.includes('/auth/reset_password')

    if (error.response?.status === 401 && !isAuthEndpoint) {
      storage.clearAuth()
      if (onUnauthorized) onUnauthorized()
    }
    return Promise.reject(normalizeError(error))
  }
)

export function normalizeError(error) {
  const payload = error.response?.data
  const normalized = new Error(payload?.message || error.message || 'Request failed')
  normalized.errors = payload?.errors || []
  normalized.status = error.response?.status
  normalized.success = false
  return normalized
}

export async function unwrap(promise) {
  const response = await promise
  const body = response.data
  return {
    data: body.data,
    meta: body.meta,
    message: body.message,
    success: body.success,
  }
}

export default api
