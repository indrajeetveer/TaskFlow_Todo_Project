import { useEffect, useState } from 'react'
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import {
  CalendarDays,
  Kanban,
  LayoutDashboard,
  ListChecks,
  ListTodo,
  LogOut,
  Menu,
  Settings,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'

/**
 * Primary navigation model. Used by both the desktop sidebar and the mobile
 * drawer, and to resolve the current page label shown in the header.
 */
const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/tasks', label: 'My Tasks', icon: ListTodo },
  { to: '/weekly', label: 'Weekly Board', icon: Kanban },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
]

function navLinkClass({ isActive }) {
  return [
    'flex items-center gap-3 rounded-lg px-3 py-2 text-supporting font-medium transition-colors',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
    isActive
      ? 'bg-primary/10 text-primary'
      : 'text-muted hover:bg-background hover:text-ink',
  ].join(' ')
}

/**
 * Sidebar body shared by the fixed desktop rail and the mobile drawer.
 * `onNavigate` lets the drawer close itself when a link is tapped.
 */
function SidebarContent({ onNavigate, onLogout }) {
  return (
    <div className="flex h-full flex-col">
      <Link
        to="/dashboard"
        onClick={onNavigate}
        className="flex items-center gap-3 rounded-lg px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
          <ListChecks className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="text-section-title font-semibold text-ink">
          TaskFlow
        </span>
      </Link>

      <nav aria-label="Main navigation" className="mt-8 flex-1">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink to={to} onClick={onNavigate} className={navLinkClass}>
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-4 border-t border-border pt-4">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-supporting font-medium text-muted transition-colors hover:bg-priority-high-bg hover:text-priority-high-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          Logout
        </button>
      </div>
    </div>
  )
}

function getInitials(name) {
  if (!name) {
    return 'U'
  }

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

/**
 * Application shell for the authenticated area: a persistent sidebar on
 * desktop, a slide-in drawer on mobile, a sticky header and the routed page
 * content in the main column.
 */
export default function MainLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  const currentLabel =
    NAV_ITEMS.find((item) => item.to === location.pathname)?.label ?? 'TaskFlow'

  // Lock body scroll while the drawer is open.
  useEffect(() => {
    if (!isDrawerOpen) {
      return undefined
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isDrawerOpen])

  // Close the drawer with the Escape key.
  useEffect(() => {
    if (!isDrawerOpen) {
      return undefined
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsDrawerOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isDrawerOpen])

  const handleLogout = () => {
    logout()
    setIsDrawerOpen(false)
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface lg:block">
        <div className="sticky top-0 h-screen px-4 py-5">
          <SidebarContent onLogout={handleLogout} />
        </div>
      </aside>

      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/40"
            onClick={() => setIsDrawerOpen(false)}
            aria-hidden="true"
          />

          <div
            id="app-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="absolute left-0 top-0 h-full w-72 max-w-[80%] border-r border-border bg-surface px-4 py-5"
          >
            <button
              type="button"
              onClick={() => setIsDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <SidebarContent
              onNavigate={() => setIsDrawerOpen(false)}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-controls="app-navigation"
              aria-expanded={isDrawerOpen}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-ink transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="min-w-0">
              <ol className="flex items-center gap-1.5 text-supporting">
                <li className="hidden text-muted sm:block">TaskFlow</li>
                <li className="hidden text-muted sm:block" aria-hidden="true">
                  /
                </li>
                <li className="truncate font-semibold text-ink">
                  {currentLabel}
                </li>
              </ol>
            </nav>

            <NavLink
              to="/profile"
              aria-label="View your profile"
              className="ml-auto flex items-center gap-2 rounded-lg p-1 pr-2 transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-caption font-semibold text-primary">
                {getInitials(user?.name)}
              </span>
              <span className="hidden max-w-[10rem] truncate text-supporting font-medium text-ink sm:block">
                {user?.name}
              </span>
            </NavLink>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
