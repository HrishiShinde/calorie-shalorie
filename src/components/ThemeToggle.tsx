import { Moon, Sun } from 'lucide-react'

export default function ThemeToggle({ isDark, onToggle }: { isDark: boolean; onToggle: () => void }) {
  return (
    <button type="button" onClick={onToggle} aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`} title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      className="rounded-full border border-line bg-surface p-2.5 text-muted shadow-sm transition-colors hover:bg-elevated hover:text-ink">
      {isDark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  )
}
