import { Clock3, Coffee, Cookie, Moon, Pencil, Sun, Trash2 } from 'lucide-react'
import type { Intake, MealType } from '../types/intake'

const mealLabels: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
}

const mealMarks = {
  breakfast: { Icon: Coffee, tone: 'text-honey', wash: 'bg-honey/15' },
  lunch: { Icon: Sun, tone: 'text-sage', wash: 'bg-sage/20' },
  dinner: { Icon: Moon, tone: 'text-accent', wash: 'bg-accent/10' },
  snack: { Icon: Cookie, tone: 'text-sage', wash: 'bg-sage/20' },
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(value))
}

function formatAmount(value: number | null, suffix: string) {
  return value == null ? '—' : `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(value)} ${suffix}`
}

export default function IntakeCard({ intake, onEdit, onDelete }: { intake: Intake; onEdit: (intake: Intake) => void; onDelete: (intake: Intake) => void }) {
  const mealType = intake.meal_type ?? 'snack'
  const { Icon, tone, wash } = mealMarks[mealType]

  return (
    <article className="group rounded-[1.65rem] border border-line bg-surface p-5 shadow-card sm:p-6">
      <div className="flex gap-4 sm:gap-5">
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${wash} ${tone}`} aria-hidden="true">
          <Icon size={21} strokeWidth={1.8} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h3 className="font-semibold text-ink">{mealLabels[mealType]}</h3>
                <span className="text-line">·</span>
                <span className="inline-flex items-center gap-1.5 text-sm text-muted"><Clock3 size={14} />{formatTime(intake.logged_at)}</span>
              </div>
                {intake.items.length > 0 && <p className="mt-1 inline-flex rounded-full bg-sage/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-sage">{intake.items.length} ITEM{intake.items.length === 1 ? '' : 'S'}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
              <button onClick={() => onEdit(intake)} aria-label={`Edit ${mealLabels[mealType].toLowerCase()} intake`} title="Edit intake" className="rounded-full p-2 text-muted transition-colors hover:bg-elevated hover:text-ink"><Pencil size={15} /></button>
              <button onClick={() => onDelete(intake)} aria-label={`Delete ${mealLabels[mealType].toLowerCase()} intake`} title="Delete intake" className="rounded-full p-2 text-muted transition-colors hover:bg-danger-soft hover:text-danger"><Trash2 size={15} /></button>
            </div>
          </div>

          <p className="mt-3 whitespace-pre-wrap break-words text-[15px] leading-7 text-body">{intake.user_log || 'No food description'}</p>

          <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-line/80 pt-4">
            <div><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Energy</p><p className="mt-0.5 font-sans text-sm font-semibold tabular-nums text-ink">{formatAmount(intake.total_calories, 'kcal')}</p></div>
            <div><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Protein</p><p className="mt-0.5 font-sans text-sm font-semibold tabular-nums text-sage">{formatAmount(intake.total_protein, 'g')}</p></div>
          </div>
        </div>
      </div>
    </article>
  )
}
