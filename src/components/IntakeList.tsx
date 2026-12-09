import { Utensils } from 'lucide-react'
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
  if (loading) return <div className="py-16 text-center text-sm text-muted" role="status">Loading your entries…</div>
  if (error) return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-6 text-center">
      <p className="text-sm leading-6 text-rose-800">{error}</p>
      <button onClick={onRetry} className="mt-4 rounded-full border border-rose-300 px-4 py-2 text-sm font-medium text-rose-800 hover:bg-white">Try again</button>
    </div>
  )
  if (intakes.length === 0) return (
    <div className="flex flex-col items-center py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#edf2eb] text-accent"><Utensils size={20} /></div>
      <h3 className="mt-4 font-semibold text-ink">Nothing logged yet</h3>
      <p className="mt-1 max-w-xs text-sm leading-6 text-muted">Your meals for this day will show up here. Add your first intake whenever you’re ready.</p>
    </div>
  )
  return <div>{intakes.map((intake) => <IntakeCard key={intake.id} intake={intake} onEdit={onEdit} onDelete={onDelete} />)}</div>
}
