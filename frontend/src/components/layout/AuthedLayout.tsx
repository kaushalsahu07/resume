import { Navigate, Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { LogOut, Settings, LayoutDashboard, Plus, Loader2 } from 'lucide-react'
import { BrandMark } from '../common/BrandMark'

export default function AuthedLayout() {
  const { user, loading, logout } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground text-sm font-medium">
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-surface border border-border shadow-xs">
          <Loader2 className="w-4 h-4 animate-spin text-foreground" />
          <span>Loading studio...</span>
        </div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" />

  const isDashboard = location.pathname === '/dashboard'
  const isUpload = location.pathname === '/upload'
  const isAccount = location.pathname === '/account'

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="w-full px-4 sm:px-8 h-16 flex items-center justify-between sticky top-0 z-50 bg-surface/90 backdrop-blur-md border-b border-border">
        <div className="flex items-center gap-6">
          <BrandMark to="/" />

          <nav className="hidden md:flex items-center gap-1" aria-label="Studio navigation">
            <Link
              to="/dashboard"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isDashboard
                  ? 'bg-surface-subtle text-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-surface-subtle/60'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </Link>
            <Link
              to="/upload"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isUpload
                  ? 'bg-surface-subtle text-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-surface-subtle/60'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Portfolio</span>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <Link
            to="/dashboard"
            className={`md:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isDashboard
                ? 'bg-surface-subtle text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Dashboard
          </Link>

          <Link
            to="/account"
            aria-label="Account settings"
            className={`inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isAccount
                ? 'bg-foreground text-primary-foreground border-foreground'
                : 'bg-surface border-border text-foreground hover:border-border-strong hover:bg-surface-subtle/60'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                isAccount ? 'bg-white/20 text-white' : 'bg-surface-subtle text-foreground'
              }`}
            >
              {user.name?.charAt(0)?.toUpperCase() || <Settings className="w-3 h-3" />}
            </span>
            <span className="hidden sm:inline max-w-[140px] truncate">{user.name}</span>
          </Link>

          <button
            type="button"
            onClick={logout}
            aria-label="Log out"
            title="Log out"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold bg-surface border border-border text-muted-foreground hover:text-red-700 hover:border-red-200 hover:bg-red-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
    </div>
  )
}
