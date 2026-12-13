import { useEffect, useState } from 'react'
import LoginPage from './components/LoginPage'
import CalorieShalorie from './pages/CalorieShalorie'
import NetworkStatus from './components/NetworkStatus'
import { clearTraccTokens, restoreTraccSession, type TraccUser } from './services/traccAuthService'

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

  if (!authReady) return <><main className="flex min-h-screen items-center justify-center bg-paper text-sm text-muted" role="status">Restoring your session…</main><NetworkStatus /></>
  if (!user) return <><LoginPage onLogin={setUser} isDark={isDark} onToggleTheme={() => setIsDark((current) => !current)} /><NetworkStatus /></>

  return <><CalorieShalorie user={user} isDark={isDark} onToggleTheme={() => setIsDark((current) => !current)} onSignOut={() => { clearTraccTokens(); setUser(null) }} /><NetworkStatus /></>
}
