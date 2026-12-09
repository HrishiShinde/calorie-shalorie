import { useState } from 'react'
import type { FormEvent } from 'react'
import { LockKeyhole } from 'lucide-react'
import { loginWithTracc, type TraccUser } from '../services/traccAuthService'
import ThemeToggle from './ThemeToggle'

export default function LoginPage({ onLogin, isDark, onToggleTheme }: { onLogin: (user: TraccUser) => void; isDark: boolean; onToggleTheme: () => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const result = await loginWithTracc(username, password)
      onLogin(result.user)
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Sign-in failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-paper px-4 py-10 text-ink">
      <div className="absolute right-5 top-5"><ThemeToggle isDark={isDark} onToggle={onToggleTheme} /></div>
      <section className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-7 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#edf2eb] text-accent"><LockKeyhole size={20} /></div>
        <p className="text-sm font-bold tracking-[0.09em] text-accent">CALORIE SHALORIE</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Welcome back</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Sign in with your Tracc account to continue.</p>

        <form onSubmit={submit} className="mt-7 space-y-5">
          <label htmlFor="username" className="block text-sm font-medium text-ink">
            Username
            <input id="username" name="username" type="text" autoComplete="username" required maxLength={150} value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="mt-2 block w-full rounded-xl border border-stone-200 px-4 py-3 text-[15px] outline-none focus:border-accent focus:ring-2 focus:ring-accent/15" />
          </label>
          <label htmlFor="password" className="block text-sm font-medium text-ink">
            Password
            <input id="password" name="password" type="password" autoComplete="current-password" required value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 block w-full rounded-xl border border-stone-200 px-4 py-3 text-[15px] outline-none focus:border-accent focus:ring-2 focus:ring-accent/15" />
          </label>
          {error && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm leading-5 text-rose-800">{error}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#456950] disabled:cursor-wait disabled:opacity-60">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="mt-5 text-center text-xs leading-5 text-muted">Your API tokens stay in memory for this browser session.</p>
      </section>
    </main>
  )
}
