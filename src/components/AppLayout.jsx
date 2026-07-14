import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useWorkspace } from '../context/WorkspaceContext'
import Button from './Button'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const { workspaces, activeWorkspaceId, selectWorkspace } = useWorkspace()

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">TaskNest</div>
        <nav className="sidebar-nav">
          <NavLink
            to="/dashboard"
            className={({ isActive }) => (isActive ? 'active' : undefined)}
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/workspaces"
            className={({ isActive }) => (isActive ? 'active' : undefined)}
          >
            Workspaces
          </NavLink>
          <NavLink
            to="/notifications"
            className={({ isActive }) => (isActive ? 'active' : undefined)}
          >
            Notifications
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) => (isActive ? 'active' : undefined)}
          >
            Profile
          </NavLink>
        </nav>
        <div className="sidebar-footer">
          <Button variant="ghost" onClick={logout} style={{ color: '#c5d5cc', width: '100%' }}>
            Logout
          </Button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <label htmlFor="workspace-switcher" className="muted">
              Workspace
            </label>
            <select
              id="workspace-switcher"
              className="form-control workspace-select"
              value={activeWorkspaceId || ''}
              onChange={(e) =>
                selectWorkspace(e.target.value ? Number(e.target.value) : null)
              }
            >
              {workspaces.length === 0 && <option value="">No workspaces</option>}
              {workspaces.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  {ws.name}
                </option>
              ))}
            </select>
          </div>
          <div className="topbar-right">
            <span className="muted">{user?.name}</span>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
