import { useState, useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Wallet, CheckSquare, FileText, Zap, Settings, LogOut, Sun, Moon, Menu, X } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import clsx from 'clsx'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/finance', icon: Wallet, label: 'Finance' },
  { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/notes', icon: FileText, label: 'Notes' },
]

function Sidebar({ onClose }) {
  const user = useAuthStore((s) => s.user)
  const theme = useAuthStore((s) => s.theme)
  const toggleTheme = useAuthStore((s) => s.toggleTheme)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="h-full flex flex-col py-5 px-3">
      <div className="flex items-center justify-between px-2 mb-7">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-accent-gold/20 border border-accent-gold/30 flex items-center justify-center">
            <Zap size={15} className="text-accent-gold" />
          </div>
          <span className="font-display font-bold text-lg text-cream tracking-tight">Prodify</span>
        </div>
        {onClose && (
          <button onClick={onClose} className="btn-ghost p-1.5">
            <X size={16} />
          </button>
        )}
      </div>

      <nav className="flex flex-col gap-1">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) => clsx('nav-link', isActive && 'active')}
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-1">
        <button onClick={toggleTheme} className="nav-link w-full text-left">
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>

        <NavLink
          to="/settings"
          onClick={onClose}
          className={({ isActive }) => clsx('nav-link', isActive && 'active')}
        >
          <Settings size={17} />
          <span>Settings</span>
        </NavLink>

        <div className="flex items-center gap-3 px-3 py-3 border-t border-white/5 mt-2 pt-4">
          <div className="w-8 h-8 rounded-xl bg-accent-gold/20 border border-accent-gold/30 flex items-center justify-center flex-shrink-0">
            <span className="font-display font-bold text-sm text-accent-gold">{user?.avatar || '?'}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-display text-cream truncate">{user?.name}</p>
            <p className="text-xs text-cream/30 truncate">{user?.email}</p>
          </div>
          <button onClick={handleLogout} className="text-cream/20 hover:text-accent-red transition-colors p-1">
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  )
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const theme = useAuthStore((s) => s.theme)

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
  }, [theme])

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-56 flex-shrink-0 flex-col bg-ink-soft border-r border-white/5">
        <Sidebar />
      </aside>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-ink-soft border-r border-white/5 z-10 animate-slide-in">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Topbar */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 bg-ink-soft border-b border-white/5 flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="btn-ghost p-2">
            <Menu size={18} />
          </button>
          <div className="flex items-center gap-2">
            <Zap size={14} className="text-accent-gold" />
            <span className="font-display font-bold text-cream">Prodify</span>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
