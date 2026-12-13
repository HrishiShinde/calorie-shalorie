import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, Leaf } from 'lucide-react'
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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-paper px-4 py-12 text-ink sm:px-6">
      <div className="absolute right-5 top-5"><ThemeToggle isDark={isDark} onToggle={onToggleTheme} /></div>
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-28 h-72 w-72 rounded-full bg-honey/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-sage/20 blur-3xl" />
      <section className="relative w-full max-w-[460px] rounded-[2rem] border border-line bg-surface p-7 shadow-soft sm:p-10">
        <a href="/" className="mb-8 flex items-center gap-3.5 border-b border-line pb-6" aria-label="Calorie Shalorie home">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sage/20 text-sage"><Leaf size={22} strokeWidth={1.8} /></span>
          <span className="font-display text-2xl font-semibold tracking-tight sm:text-[1.7rem]">Calorie Shalorie</span>
        </a>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">Your personal food journal</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-[2.7rem]">Welcome back</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Sign in with your Tracc account to continue.</p>

        <form onSubmit={submit} className="mt-8 space-y-5">
          <label htmlFor="username" className="block text-sm font-medium text-ink">
            Username
            <input id="username" name="username" type="text" autoComplete="username" required maxLength={150} value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="mt-2 block w-full rounded-xl border border-line bg-paper px-4 py-3 text-[15px] text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15" />
          </label>
          <label htmlFor="password" className="block text-sm font-medium text-ink">
            Password
            <input id="password" name="password" type="password" autoComplete="current-password" required value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 block w-full rounded-xl border border-line bg-paper px-4 py-3 text-[15px] text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15" />
          </label>
          {error && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm leading-5 text-danger">{error}</p>}
          <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3.5 text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-wait disabled:opacity-60">
            {loading ? 'Signing in…' : <>Sign in <ArrowRight size={16} /></>}
          </button>
        </form>
        <p className="mt-5 text-center text-xs leading-5 text-muted">Your API tokens stay in memory for this browser session.</p>
      </section>
    </main>
  )
}
