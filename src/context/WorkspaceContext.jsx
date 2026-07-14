import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as workspacesApi from '../api/workspaces'
import { useAuth } from './AuthContext'

const WORKSPACE_KEY = 'tasknest_workspace_id'

const WorkspaceContext = createContext(null)

export function WorkspaceProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [workspaces, setWorkspaces] = useState([])
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(() => {
    const stored = localStorage.getItem(WORKSPACE_KEY)
    return stored ? Number(stored) : null
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const refreshWorkspaces = useCallback(async () => {
    if (!isAuthenticated) {
      setWorkspaces([])
      return []
    }
    setLoading(true)
    setError(null)
    try {
      const result = await workspacesApi.listWorkspaces()
      const list = result.data || []
      setWorkspaces(list)

      if (list.length === 0) {
        setActiveWorkspaceId(null)
        localStorage.removeItem(WORKSPACE_KEY)
      } else {
        const stillValid = list.some((w) => w.id === activeWorkspaceId)
        if (!stillValid) {
          const nextId = list[0].id
          setActiveWorkspaceId(nextId)
          localStorage.setItem(WORKSPACE_KEY, String(nextId))
        }
      }
      return list
    } catch (err) {
      setError(err.message)
      return []
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated, activeWorkspaceId])

  useEffect(() => {
    if (isAuthenticated) {
      refreshWorkspaces()
    } else {
      setWorkspaces([])
      setActiveWorkspaceId(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated])

  const selectWorkspace = useCallback((id) => {
    setActiveWorkspaceId(id)
    if (id == null) {
      localStorage.removeItem(WORKSPACE_KEY)
    } else {
      localStorage.setItem(WORKSPACE_KEY, String(id))
    }
  }, [])

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === activeWorkspaceId) || null,
    [workspaces, activeWorkspaceId]
  )

  const value = useMemo(
    () => ({
      workspaces,
      activeWorkspace,
      activeWorkspaceId,
      loading,
      error,
      selectWorkspace,
      refreshWorkspaces,
    }),
    [
      workspaces,
      activeWorkspace,
      activeWorkspaceId,
      loading,
      error,
      selectWorkspace,
      refreshWorkspaces,
    ]
  )

  return (
    <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
  )
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext)
  if (!context) {
    throw new Error('useWorkspace must be used within WorkspaceProvider')
  }
  return context
}
