import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { NutritionSummaryDay, NutrientValue } from '../types/intake'

const metrics: { key: keyof Pick<NutritionSummaryDay, 'calories' | 'protein' | 'carbs' | 'fat' | 'fiber'>; label: string; unit: string }[] = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', label: 'Carbs', unit: 'g' },
  { key: 'fat', label: 'Fat', unit: 'g' },
  { key: 'fiber', label: 'Fibre', unit: 'g' },
]

function number(value: NutrientValue) {
  if (value == null || value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function format(value: number, unit: string) {
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(value)} ${unit}`
}

function dateLabel(date: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
}

function nutrientText(value: NutrientValue, unit: string) {
  const parsed = number(value)
  return parsed == null ? 'Incomplete' : format(parsed, unit)
}

export default function DailySummaryBreakdown({ days }: { days: NutritionSummaryDay[] }) {
  const knownCalories = days.map((day) => number(day.calories)).filter((value): value is number => value != null)
  const maximumCalories = Math.max(0, ...knownCalories)

  return <>
    <section className="mt-7 rounded-[1.7rem] border border-line bg-surface p-5 shadow-card sm:p-6" aria-labelledby="summary-chart-heading">
      <div>
        <h2 id="summary-chart-heading" className="font-display text-xl font-medium text-ink">Daily calorie pattern</h2>
        <p className="mt-1 text-xs leading-5 text-muted">Bar height compares reported calories across days. Gaps and marks indicate missing data, not zero intake.</p>
      </div>
      <div className="mt-5 overflow-x-auto pb-2">
        <div className="grid min-w-max grid-flow-col auto-cols-[2.75rem] items-end gap-2 border-b border-line px-1">
          {days.map((day) => {
            const calories = number(day.calories)
            const height = calories == null || maximumCalories <= 0 ? 0 : Math.max(3, (calories / maximumCalories) * 112)
            const description = !day.logged ? 'No intake logged' : calories == null ? 'Calories incomplete' : format(calories, 'kcal')
            return <div key={day.date} className="flex flex-col items-center" title={`${dateLabel(day.date, { weekday: 'long', month: 'long', day: 'numeric' })}: ${description}`}>
              <div className="flex h-32 w-full items-end justify-center">
                {!day.logged ? <div aria-hidden="true" className="mb-1 h-1 w-5 shrink-0 border-t border-dashed border-muted/60" /> : calories == null ? <div aria-hidden="true" className="mb-1 h-2 w-5 shrink-0 rounded-sm border border-dashed border-honey bg-elevated" /> : <div aria-hidden="true" className="w-5 shrink-0 rounded-t-md bg-accent" style={{ height: `${height}px` }} />}
              </div>
              <span className="mt-2 text-[9px] font-medium uppercase text-muted">{dateLabel(day.date, { weekday: 'narrow' })}</span>
              <span className="mb-2 text-[10px] tabular-nums text-ink">{dateLabel(day.date, { day: 'numeric' })}</span>
            </div>
          })}
        </div>
      </div>
    </section>

    <section className="mt-7" aria-labelledby="summary-days-heading">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">Day by day</p><h2 id="summary-days-heading" className="mt-1 font-display text-2xl font-medium tracking-tight text-ink">Daily breakdown</h2></div>
        <span className="text-xs text-muted">{days.length} {days.length === 1 ? 'day' : 'days'}</span>
      </div>
      <div className="space-y-2">
        {days.map((day) => {
          const incomplete = day.logged && metrics.some(({ key }) => number(day[key]) == null)
          return <article key={day.date} className="rounded-2xl border border-line bg-surface px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><h3 className="font-semibold text-ink">{dateLabel(day.date, { weekday: 'long', month: 'short', day: 'numeric' })}</h3><p className="mt-0.5 text-[11px] text-muted">{dateLabel(day.date, { year: 'numeric' })}</p></div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${!day.logged ? 'bg-elevated text-muted' : incomplete ? 'bg-honey/20 text-ink' : 'bg-sage/15 text-sage'}`}>{!day.logged ? 'No intake' : incomplete ? 'Logged · incomplete data' : 'Logged'}</span>
                <Link to="/" state={{ diaryDate: day.date }} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-sage transition-colors hover:bg-sage/10" aria-label={`Open diary for ${day.date}`}>Diary <ArrowUpRight size={14} /></Link>
              </div>
            </div>
            {day.logged ? <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-5">
              {metrics.map(({ key, label, unit }) => <div key={key}>
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
                <p className={`mt-0.5 text-sm font-semibold tabular-nums ${key === 'calories' ? 'text-accent' : key === 'protein' ? 'text-sage' : 'text-ink'}`}>{nutrientText(day[key], unit)}</p>
              </div>)}
            </div> : <p className="mt-3 text-xs leading-5 text-muted">No intake was logged. This day is not counted as zero consumption.</p>}
            {day.logged && incomplete && <p className="mt-3 text-[11px] leading-5 text-muted">Incomplete values are unavailable and are not represented as zero.</p>}
          </article>
        })}
      </div>
    </section>
  </>
}
