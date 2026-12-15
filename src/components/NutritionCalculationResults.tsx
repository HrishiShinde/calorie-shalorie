import type { ActivityLevel, CalculationResult } from '../types/nutrition'

function amount(value: number | string, unit: string, nearest: number) {
  const numeric = Number(value)
  return Number.isFinite(numeric)
    ? `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(Math.round(numeric / nearest) * nearest)} ${unit}`
    : '—'
}

const explanations = {
  bmr: 'Calories your body uses at rest.',
  tdee: 'Estimated daily energy use at your activity level.',
  maintenance_calories: 'Estimated daily intake to maintain current weight.',
  goal_calories: 'Recommended daily intake for your selected goal.',
}

export default function NutritionCalculationResults({ result, activityLevel, standalone = false }: {
  result: CalculationResult
  activityLevel: ActivityLevel
  standalone?: boolean
}) {
  const values: { key: keyof typeof explanations; label: string; value: number | string }[] = [
    { key: 'bmr', label: 'BMR', value: result.bmr },
    { key: 'tdee', label: 'TDEE', value: result.tdee },
    { key: 'maintenance_calories', label: 'Maintenance calories', value: result.maintenance_calories },
    { key: 'goal_calories', label: 'Goal calories', value: result.goal_calories },
  ]
  const macroEnergy = [Number(result.protein) * 4, Number(result.carbs) * 4, Number(result.fat) * 9]
    .map((value) => Number.isFinite(value) && value > 0 ? value : 0)
  const totalMacroEnergy = macroEnergy.reduce((sum, value) => sum + value, 0)
  const macroShares = totalMacroEnergy > 0 ? macroEnergy.map((value) => Math.round((value / totalMacroEnergy) * 100)) : null

  return (
    <section className="mt-6 rounded-[1.7rem] border border-line bg-surface p-5 shadow-card sm:p-6" aria-labelledby="calculation-results-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sage">{standalone ? 'Standalone estimate' : 'Personal estimate'}</p>
          <h2 id="calculation-results-title" className="mt-1 font-display text-2xl font-medium tracking-tight text-ink">Your calculation</h2>
        </div>
        <span className="rounded-full bg-honey/20 px-3 py-1 text-xs font-semibold text-ink">Estimate · not medical advice</span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {values.map(({ key, label, value }) => <article key={key} className={`rounded-2xl p-4 ${key === 'goal_calories' ? 'border border-accent/35 bg-accent/10' : key === 'maintenance_calories' ? 'border border-sage/30 bg-sage/10' : 'bg-elevated'}`}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
          <p className={`mt-1 font-sans text-2xl font-semibold tabular-nums ${key === 'goal_calories' ? 'text-accent' : key === 'maintenance_calories' ? 'text-sage' : 'text-ink'}`}>{amount(value, 'kcal', 10)}</p>
          <p className="mt-2 text-xs leading-5 text-muted">{explanations[key]}</p>
        </article>)}
      </div>

      <div className="mt-6">
        <h3 className="font-display text-xl font-medium text-ink">Recommended daily macros</h3>
        <div className="mt-3 rounded-2xl border border-line bg-paper p-4">
          {macroShares && <>
            <p className="text-xs font-medium text-muted">Approximate energy share from protein, carbohydrates and fat</p>
            <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-elevated" role="img" aria-label={`Macro energy share: protein ${macroShares[0]}%, carbohydrates ${macroShares[1]}%, fat ${macroShares[2]}%`}>
              <span className="bg-sage" style={{ width: `${macroShares[0]}%` }} />
              <span className="bg-honey" style={{ width: `${macroShares[1]}%` }} />
              <span className="bg-accent" style={{ width: `${macroShares[2]}%` }} />
            </div>
          </>}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Protein', value: result.protein, share: macroShares?.[0], tone: 'text-sage' },
              { label: 'Carbohydrates', value: result.carbs, share: macroShares?.[1], tone: 'text-ink' },
              { label: 'Fat', value: result.fat, share: macroShares?.[2], tone: 'text-accent' },
              { label: 'Fibre', value: result.fiber, share: undefined, tone: 'text-ink' },
            ].map(({ label, value, share, tone }) => <div key={label} className="rounded-xl bg-surface px-3 py-3">
              <p className="text-xs font-medium text-muted">{label}{share == null ? '' : ` · ${share}%`}</p>
              <p className={`mt-1 font-sans text-xl font-semibold tabular-nums ${tone}`}>{amount(value, 'g', 1)}</p>
            </div>)}
          </div>
        </div>
      </div>

      <details className="mt-5 rounded-xl bg-paper px-4 py-3 text-sm text-muted">
        <summary className="cursor-pointer font-semibold text-ink">Calculation assumptions</summary>
        <ul className="mt-3 space-y-2 leading-5">
          <li>Method: {result.calculation_method.replace(/_/g, ' ')}</li>
          <li>Activity multiplier ({activityLevel.replace(/_/g, ' ')}): {result.assumptions.activity_multipliers[activityLevel]}</li>
          <li>Goal adjustment: {result.assumptions.goal_adjustment_kcal_per_day} kcal/day</li>
          <li>{result.assumptions.macro_method}</li>
        </ul>
      </details>
    </section>
  )
}
