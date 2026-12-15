import { BookOpen, Calculator, ChartNoAxesColumnIncreasing, Leaf, LogOut } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import type { TraccUser } from '../services/traccAuthService'
import ThemeToggle from './ThemeToggle'

const destinations = [
  { to: '/', label: 'Diary', Icon: BookOpen, end: true },
  { to: '/calculator', label: 'Calculator', Icon: Calculator, end: false },
  { to: '/summary', label: 'Summary', Icon: ChartNoAxesColumnIncreasing, end: false },
]

function navClass(active: boolean, mobile = false) {
  const base = mobile
    ? 'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-medium transition-colors'
    : 'inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-colors'
  return `${base} ${active ? 'bg-sage/20 text-ink' : 'text-muted hover:bg-elevated hover:text-ink'}`
}

export default function AuthenticatedLayout({ user, isDark, onToggleTheme, onSignOut }: {
  user: TraccUser
  isDark: boolean
  onToggleTheme: () => void
  onSignOut: () => void
}) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-line/80 bg-paper/95 px-4 pt-4 backdrop-blur sm:px-6 sm:pt-5 lg:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 pb-4 sm:gap-3">
          <Link to="/" className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3" aria-label="Calorie Shalorie home">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage/20 text-sage sm:h-10 sm:w-10"><Leaf size={19} strokeWidth={1.8} /></span>
            <span className="min-w-0">
              <span className="block whitespace-nowrap font-display text-xl font-semibold leading-none tracking-tight sm:text-2xl">Calorie Shalorie</span>
              <span className="mt-1 hidden text-[9px] font-medium uppercase tracking-[0.19em] text-muted sm:block">A personal food journal</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
            {destinations.map(({ to, label, Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => navClass(isActive)}>
                <Icon size={17} strokeWidth={1.8} />{label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
            <span className="hidden h-8 items-center gap-2 border-l border-line pl-3 lg:flex" title={user.username}>
              <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full bg-surface text-xs font-semibold text-ink">{user.username.slice(0, 1).toUpperCase()}</span>
              <span className="max-w-28 truncate text-sm font-medium text-muted">{user.username}</span>
            </span>
            <button type="button" onClick={onSignOut} className="inline-flex items-center gap-2 rounded-full px-1.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-elevated hover:text-ink sm:px-3" aria-label="Sign out" title="Sign out">
              <LogOut size={17} /><span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="app-route-content">
        <Outlet />
      </div>

      <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-soft backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-md items-stretch gap-1">
          {destinations.map(({ to, label, Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => navClass(isActive, true)}>
              <Icon size={19} strokeWidth={1.8} /><span className="truncate">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
