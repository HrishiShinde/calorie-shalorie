import { useEffect, useState } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import AuthenticatedLayout from './components/AuthenticatedLayout'
import LoginPage from './components/LoginPage'
import CalorieShalorie from './pages/CalorieShalorie'
import CalculatorPage from './pages/CalculatorPage'
import WeeklySummaryPage from './pages/WeeklySummaryPage'
import NetworkStatus from './components/NetworkStatus'
import { clearTraccTokens, restoreTraccSession, type TraccUser } from './services/traccAuthService'

function SessionLoading() {
  return <main className="flex min-h-screen items-center justify-center bg-paper text-sm text-muted" role="status">Restoring your session…</main>
}

function RequireAuth({ authReady, user }: { authReady: boolean; user: TraccUser | null }) {
  const location = useLocation()
  if (!authReady) return <SessionLoading />
  return user ? <Outlet /> : <Navigate to="/login" state={{ from: location }} replace />
}

function LoginRoute({ authReady, user, onLogin, isDark, onToggleTheme }: {
  authReady: boolean
  user: TraccUser | null
  onLogin: (user: TraccUser) => void
  isDark: boolean
  onToggleTheme: () => void
}) {
  const location = useLocation()
  const navigate = useNavigate()

  if (!authReady) return <SessionLoading />
  if (user) return <Navigate to="/" replace />

  const handleLogin = (authenticatedUser: TraccUser) => {
    onLogin(authenticatedUser)
    const returnPath = (location.state as { from?: { pathname?: string; search?: string; hash?: string } } | null)?.from
    const destination = returnPath?.pathname?.startsWith('/')
      ? `${returnPath.pathname}${returnPath.search ?? ''}${returnPath.hash ?? ''}`
      : '/'
    navigate(destination, { replace: true })
  }

  return <LoginPage onLogin={handleLogin} isDark={isDark} onToggleTheme={onToggleTheme} />
}

export default function App() {
  const [user, setUser] = useState<TraccUser | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [isDark, setIsDark] = useState(() => localStorage.getItem('calorie-shalorie-theme') === 'dark')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    localStorage.setItem('calorie-shalorie-theme', isDark ? 'dark' : 'light')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#211d1a' : '#f7f3ea')
  }, [isDark])

  useEffect(() => {
    let active = true
    const onExpired = () => setUser(null)
    window.addEventListener('tracc-auth-expired', onExpired)
    void restoreTraccSession().then((restoredUser) => {
      if (active) {
        setUser(restoredUser)
        setAuthReady(true)
      }
    })
    return () => {
      active = false
      window.removeEventListener('tracc-auth-expired', onExpired)
    }
  }, [])

  const toggleTheme = () => setIsDark((current) => !current)
  const signOut = () => {
    clearTraccTokens()
    setUser(null)
  }

  return (
    <>
    <Routes>
      <Route path="/login" element={<LoginRoute authReady={authReady} user={user} onLogin={setUser} isDark={isDark} onToggleTheme={toggleTheme} />} />
      <Route element={<RequireAuth authReady={authReady} user={user} />}>
        <Route element={<AuthenticatedLayout user={user!} isDark={isDark} onToggleTheme={toggleTheme} onSignOut={signOut} />}>
          <Route index element={<CalorieShalorie />} />
          <Route path="calculator" element={<CalculatorPage />} />
          <Route path="summary" element={<WeeklySummaryPage />} />
        </Route>
      </Route>
      <Route path="*" element={!authReady ? <SessionLoading /> : <Navigate to={user ? '/' : '/login'} replace />} />
    </Routes>
    <NetworkStatus />
    </>
  )
}
