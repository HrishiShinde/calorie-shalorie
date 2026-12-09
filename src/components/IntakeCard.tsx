import { Clock3, Pencil, Trash2 } from 'lucide-react'
import type { Intake, MealType } from '../types/intake'

const mealLabels: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
}

const mealMarks: Record<MealType, string> = {
  breakfast: 'B',
  lunch: 'L',
  dinner: 'D',
  snack: 'S',
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(value))
}

function formatAmount(value: number | null, suffix: string) {
  return value == null ? '—' : `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(value)} ${suffix}`
}

export default function IntakeCard({ intake, onEdit, onDelete }: { intake: Intake; onEdit: (intake: Intake) => void; onDelete: (intake: Intake) => void }) {
  const mealType = intake.meal_type ?? 'snack'
  return (
    <article className="group flex gap-4 border-b border-stone-200/80 py-5 last:border-b-0">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#edf2eb] text-sm font-semibold text-accent">
        {mealMarks[mealType]}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="font-semibold capitalize text-ink">{mealLabels[mealType]}</h3>
            <span className="text-stone-300">·</span>
            <span className="inline-flex items-center gap-1 text-sm text-muted"><Clock3 size={14} />{formatTime(intake.logged_at)}</span>
          </div>
          <div className="flex shrink-0 items-center gap-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <button onClick={() => onEdit(intake)} aria-label={`Edit ${mealLabels[mealType].toLowerCase()} intake`} className="rounded-full p-2 text-muted hover:bg-stone-100 hover:text-ink"><Pencil size={15} /></button>
            <button onClick={() => onDelete(intake)} aria-label={`Delete ${mealLabels[mealType].toLowerCase()} intake`} className="rounded-full p-2 text-muted hover:bg-rose-50 hover:text-rose-700"><Trash2 size={15} /></button>
          </div>
        </div>
        <p className="mt-2 whitespace-pre-wrap break-words text-[15px] leading-6 text-[#525750]">
          {intake.user_log || 'No food description'}
        </p>
        {intake.items.length > 0 && (
          <p className="mt-2 text-xs text-muted">{intake.items.length} item{intake.items.length === 1 ? '' : 's'} recorded</p>
        )}
        <div className="mt-3 flex gap-4 text-sm">
          <span><strong className="font-semibold text-ink">{formatAmount(intake.total_calories, 'kcal')}</strong><span className="ml-1 text-muted">calories</span></span>
          <span><strong className="font-semibold text-ink">{formatAmount(intake.total_protein, 'g')}</strong><span className="ml-1 text-muted">protein</span></span>
        </div>
      </div>
    </article>
  )
}
