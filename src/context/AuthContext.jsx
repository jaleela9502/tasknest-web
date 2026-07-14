import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as authApi from '../api/auth'
import { setUnauthorizedHandler, storage } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => storage.getUser())
  const [token, setToken] = useState(() => storage.getToken())
  const [bootstrapping, setBootstrapping] = useState(true)

  const clearSession = useCallback(() => {
    storage.clearAuth()
    setUser(null)
    setToken(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession()
      navigate('/login', { replace: true })
    })
    setBootstrapping(false)
    return () => setUnauthorizedHandler(null)
  }, [clearSession, navigate])

  const persistSession = useCallback((nextUser, nextToken) => {
    storage.setUser(nextUser)
    storage.setToken(nextToken)
    setUser(nextUser)
    setToken(nextToken)
  }, [])

  const login = useCallback(async (credentials) => {
    const result = await authApi.login(credentials)
    persistSession(result.data.user, result.data.token)
    return result
  }, [persistSession])

  const register = useCallback(async (payload) => {
    const result = await authApi.register(payload)
    persistSession(result.data.user, result.data.token)
    return result
  }, [persistSession])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // Still clear local session if API call fails
    }
    clearSession()
    navigate('/login', { replace: true })
  }, [clearSession, navigate])

  const updateUser = useCallback((nextUser) => {
    storage.setUser(nextUser)
    setUser(nextUser)
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      bootstrapping,
      login,
      register,
      logout,
      updateUser,
    }),
    [user, token, bootstrapping, login, register, logout, updateUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
