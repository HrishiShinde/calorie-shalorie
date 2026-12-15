import { Beef, Flame } from 'lucide-react'
import type { DailyNutrition, NutrientValue } from '../types/intake'

type NutrientKey = 'calories' | 'protein' | 'carbs' | 'fat' | 'fiber'
type TargetKey = 'calories_target' | 'protein_target' | 'carbs_target' | 'fat_target' | 'fiber_target'

const nutrients: { key: NutrientKey; target: TargetKey; label: string; unit: string; primary: boolean }[] = [
  { key: 'calories', target: 'calories_target', label: 'Calories', unit: 'kcal', primary: true },
  { key: 'protein', target: 'protein_target', label: 'Protein', unit: 'g', primary: true },
  { key: 'carbs', target: 'carbs_target', label: 'Carbohydrates', unit: 'g', primary: false },
  { key: 'fat', target: 'fat_target', label: 'Fat', unit: 'g', primary: false },
  { key: 'fiber', target: 'fiber_target', label: 'Fibre', unit: 'g', primary: false },
]

function numeric(value: NutrientValue): number | null {
  if (value == null || value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function amount(value: number, unit: string) {
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(value)} ${unit}`
}

function NutrientMetric({ daily, nutrient }: { daily: DailyNutrition; nutrient: typeof nutrients[number] }) {
  const consumed = numeric(daily.totals[nutrient.key])
  const target = numeric(daily.targets?.[nutrient.target] ?? null)
  const canShowProgress = daily.targets_configured && consumed != null && target != null && target > 0
  const hasPositiveTarget = daily.targets_configured && target != null && target > 0
  const percent = canShowProgress ? Math.max(0, (consumed / target) * 100) : 0
  const remaining = canShowProgress ? target - consumed : null

  if (nutrient.primary) {
    const Icon = nutrient.key === 'calories' ? Flame : Beef
    return <article className={`rounded-2xl border p-4 sm:p-5 ${nutrient.key === 'calories' ? 'border-accent/20 bg-surface' : 'border-sage/25 bg-surface'}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${nutrient.key === 'calories' ? 'bg-accent/10 text-accent' : 'bg-sage/15 text-sage'}`}><Icon size={18} /></span>
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{nutrient.label}</p><p className="mt-0.5 font-sans text-xl font-semibold tabular-nums text-ink sm:text-2xl">{consumed == null ? 'Incomplete' : amount(consumed, nutrient.unit)}</p></div>
        </div>
        {hasPositiveTarget && <p className="shrink-0 text-right text-xs text-muted">of {amount(target!, nutrient.unit)}</p>}
      </div>
      {canShowProgress && <>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-elevated" role="progressbar" aria-label={`${nutrient.label} target progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round(percent))}>
          <div className={`h-full rounded-full transition-[width] duration-300 ${nutrient.key === 'calories' ? 'bg-accent' : 'bg-sage'}`} style={{ width: `${Math.min(100, percent)}%` }} />
        </div>
        <p className="mt-2 text-xs font-medium text-muted">{remaining! >= 0 ? `${amount(remaining!, nutrient.unit)} remaining` : `${amount(Math.abs(remaining!), nutrient.unit)} over target`}</p>
      </>}
      {consumed == null && <p className="mt-2 text-xs leading-5 text-muted">Tracking data is incomplete for this nutrient.</p>}
    </article>
  }

  return <article className="min-w-0 border-l border-line px-3 py-1 first:border-l-0 sm:px-4">
    <p className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{nutrient.label}</p>
    <p className="mt-1 truncate font-sans text-sm font-semibold tabular-nums text-ink">{consumed == null ? 'Incomplete' : amount(consumed, nutrient.unit)}{hasPositiveTarget ? <span className="font-normal text-muted"> / {amount(target!, nutrient.unit)}</span> : null}</p>
    {canShowProgress && <>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface" role="progressbar" aria-label={`${nutrient.label} target progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round(percent))}>
        <div className="h-full rounded-full bg-sage" style={{ width: `${Math.min(100, percent)}%` }} />
      </div>
      <p className="mt-1 text-[10px] leading-4 text-muted">{remaining! >= 0 ? `${amount(remaining!, nutrient.unit)} left` : `${amount(Math.abs(remaining!), nutrient.unit)} over`}</p>
    </>}
    {consumed == null && <p className="mt-1 text-[10px] leading-4 text-muted">Tracking data incomplete</p>}
  </article>
}

export default function DailyNutritionSummary({ daily, mealCount }: { daily: DailyNutrition | null | undefined; mealCount: number }) {
  if (!daily) return <section aria-label="Daily summary" className="mt-7 rounded-[1.7rem] border border-line bg-elevated/80 px-5 py-4 sm:mt-8"><p className="text-sm text-muted">Daily nutrition totals are not available for this date.</p></section>

  return <section aria-label="Daily summary" className="mt-7 rounded-[1.7rem] border border-line bg-elevated/80 p-4 sm:mt-8 sm:p-5">
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="font-display text-lg font-medium text-ink">Daily nutrition</h2>
      <span className="text-xs font-medium text-muted">{mealCount} {mealCount === 1 ? 'meal' : 'meals'} logged</span>
    </div>
    {!daily.targets_configured && <p className="mb-3 text-xs leading-5 text-muted">Daily totals from your logged food. Add active targets in Calculator to see progress.</p>}
    <div className="grid gap-2 sm:grid-cols-2">
      {nutrients.filter((item) => item.primary).map((nutrient) => <NutrientMetric key={nutrient.key} daily={daily} nutrient={nutrient} />)}
    </div>
    <div className="mt-3 grid grid-cols-3 rounded-xl border border-line bg-paper/70 py-3">
      {nutrients.filter((item) => !item.primary).map((nutrient) => <NutrientMetric key={nutrient.key} daily={daily} nutrient={nutrient} />)}
    </div>
    {nutrients.some(({ key }) => numeric(daily.totals[key]) == null) && <p className="mt-3 text-[11px] leading-5 text-muted">Incomplete means one or more logged items do not have a value for that nutrient. Missing values are not counted as zero.</p>}
  </section>
}
