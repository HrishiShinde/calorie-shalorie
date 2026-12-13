import { BookOpen, UtensilsCrossed } from 'lucide-react'
import type { Intake } from '../types/intake'
import IntakeCard from './IntakeCard'

export default function IntakeList({ intakes, loading, error, onRetry, onEdit, onDelete }: {
  intakes: Intake[]
  loading: boolean
  error: string | null
  onRetry: () => void
  onEdit: (intake: Intake) => void
  onDelete: (intake: Intake) => void
}) {
  if (loading) return (
    <div className="space-y-3" role="status" aria-label="Loading food entries">
      {[0, 1].map((item) => <div key={item} className="animate-pulse rounded-[1.65rem] border border-line bg-surface p-6">
        <div className="flex gap-4"><div className="h-12 w-12 rounded-2xl bg-elevated" /><div className="flex-1 space-y-3 pt-1"><div className="h-4 w-32 rounded-full bg-elevated" /><div className="h-3 w-5/6 rounded-full bg-elevated" /><div className="h-3 w-2/3 rounded-full bg-elevated" /></div></div>
      </div>)}
      <span className="sr-only">Loading your entries…</span>
    </div>
  )

  if (error) return (
    <div className="rounded-[1.65rem] border border-danger/25 bg-danger-soft px-5 py-7 text-center">
      <p className="mx-auto max-w-lg text-sm leading-6 text-danger">{error}</p>
      <button onClick={onRetry} className="mt-4 rounded-full border border-danger/30 px-5 py-2.5 text-sm font-semibold text-danger transition-colors hover:bg-surface">Try again</button>
    </div>
  )

  if (intakes.length === 0) return (
    <div className="overflow-hidden rounded-[1.8rem] border border-line bg-surface px-6 py-12 text-center sm:py-16">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage/20 text-sage"><BookOpen size={22} strokeWidth={1.7} /></div>
      <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">A fresh page</p>
      <h3 className="mx-auto mt-2 max-w-sm font-display text-2xl font-medium leading-tight text-ink sm:text-3xl">Every good food journal starts somewhere.</h3>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted">When you’re ready, add a meal and leave yourself a little note about it.</p>
      <UtensilsCrossed className="mx-auto mt-7 text-honey" size={18} strokeWidth={1.5} aria-hidden="true" />
    </div>
  )

  return <div className="space-y-3">{intakes.map((intake) => <IntakeCard key={intake.id} intake={intake} onEdit={onEdit} onDelete={onDelete} />)}</div>
}
