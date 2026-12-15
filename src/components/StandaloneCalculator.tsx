import { useState } from 'react'
import type { FormEvent } from 'react'
import { RotateCcw, Sparkles } from 'lucide-react'
import { calculateStandaloneNutrition } from '../services/nutritionService'
import type { ActivityLevel, CalculationResult, NutritionGoal } from '../types/nutrition'
import NutritionCalculationResults from './NutritionCalculationResults'
import ActivityLevelSelector from './ActivityLevelSelector'
import GoalSelector from './GoalSelector'
import GoalRateControl from './GoalRateControl'
import { resolveGoalRate } from '../lib/calculatorValidation'

const selectClass = 'mt-2 block w-full rounded-xl border border-line bg-paper pl-3 pr-4 py-3 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15'

export default function StandaloneCalculator() {
  const [age, setAge] = useState('')
  const [sex, setSex] = useState<'' | 'M' | 'F'>('')
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [activity, setActivity] = useState<ActivityLevel | ''>('')
  const [goal, setGoal] = useState<NutritionGoal | ''>('')
  const [rate, setRate] = useState('')
  const [result, setResult] = useState<CalculationResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setResult(null)
    const ageValue = Number(age)
    const heightValue = Number(height)
    const weightValue = Number(weight)
    const rateValue = goal === 'maintain' ? null : resolveGoalRate(rate)
    if (!Number.isInteger(ageValue) || ageValue < 18 || ageValue > 100) return setError('Age must be a whole number from 18 to 100.')
    if (!sex) return setError('Select the sex required by the calculation.')
    if (!Number.isFinite(heightValue) || heightValue < 100 || heightValue > 250) return setError('Height must be between 100 and 250 cm.')
    if (!Number.isFinite(weightValue) || weightValue < 30 || weightValue > 300) return setError('Weight must be between 30 and 300 kg.')
    if (!activity || !goal) return setError('Choose an activity level and goal.')
    if (goal !== 'maintain' && rateValue == null) return setError('Enter a rate greater than 0 and no more than 0.50 kg/week, with up to two decimal places.')

    setBusy(true)
    try {
      const data = await calculateStandaloneNutrition({
        age: ageValue,
        sex,
        height_cm: heightValue,
        weight_kg: weightValue,
        activity_level: activity,
        goal,
        ...(goal === 'maintain' ? {} : { goal_rate: rateValue! }),
      })
      setResult(data)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not calculate. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  function reset() {
    setAge('')
    setSex('')
    setHeight('')
    setWeight('')
    setActivity('')
    setGoal('')
    setRate('')
    setResult(null)
    setError(null)
  }

  return <div>
    <section className="mt-7 rounded-[1.7rem] border border-line bg-surface p-5 shadow-card sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage/15 text-sage"><Sparkles size={18} /></span>
        <div><h2 className="font-display text-2xl font-medium tracking-tight text-ink">Calculate with temporary details</h2><p className="mt-1 text-sm leading-6 text-muted">These details are sent for this calculation only. They are not saved to Tracc or this browser.</p></div>
      </div>
      <form onSubmit={calculate} className="mt-6 space-y-6">
        <section className="rounded-2xl border border-line bg-paper p-4 sm:p-5" aria-labelledby="standalone-details-heading">
          <div className="flex items-baseline justify-between gap-3"><div><h3 id="standalone-details-heading" className="font-display text-xl font-medium text-ink">Personal details</h3><p className="mt-1 text-xs text-muted">Used for this estimate only.</p></div><span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-sage">Temporary</span></div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label htmlFor="standalone-age" className="text-sm font-medium text-ink">Age
              <div className="mt-2 flex overflow-hidden rounded-xl border border-line bg-surface focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15">
                <input id="standalone-age" type="number" min="18" max="100" step="1" inputMode="numeric" required value={age} onChange={(event) => { setAge(event.target.value); setResult(null); setError(null) }} className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-ink outline-none" placeholder="18–100" />
                <span className="flex items-center bg-elevated px-3 text-xs text-muted">years</span>
              </div>
              <span className="mt-1 block text-[11px] font-normal text-muted">18–100 years</span>
            </label>
            <label htmlFor="standalone-sex" className="text-sm font-medium text-ink">Sex
              <select id="standalone-sex" required value={sex} onChange={(event) => { setSex(event.target.value as '' | 'M' | 'F'); setResult(null); setError(null) }} className={selectClass}><option value="">Choose</option><option value="M">Male</option><option value="F">Female</option></select>
            </label>
            <label htmlFor="standalone-height" className="text-sm font-medium text-ink">Height
              <div className="mt-2 flex overflow-hidden rounded-xl border border-line bg-surface focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15">
                <input id="standalone-height" type="number" min="100" max="250" step="0.1" inputMode="decimal" required value={height} onChange={(event) => { setHeight(event.target.value); setResult(null); setError(null) }} className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-ink outline-none" placeholder="100–250" />
                <span className="flex items-center bg-elevated px-3 text-xs text-muted">cm</span>
              </div>
              <span className="mt-1 block text-[11px] font-normal text-muted">100–250 cm</span>
            </label>
            <label htmlFor="standalone-weight" className="text-sm font-medium text-ink">Weight
              <div className="mt-2 flex overflow-hidden rounded-xl border border-line bg-surface focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15">
                <input id="standalone-weight" type="number" min="30" max="300" step="0.1" inputMode="decimal" required value={weight} onChange={(event) => { setWeight(event.target.value); setResult(null); setError(null) }} className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-ink outline-none" placeholder="30–300" />
                <span className="flex items-center bg-elevated px-3 text-xs text-muted">kg</span>
              </div>
              <span className="mt-1 block text-[11px] font-normal text-muted">30–300 kg</span>
            </label>
          </div>
        </section>
        <GoalSelector value={goal} onChange={(value) => { setGoal(value); setRate(''); setResult(null); setError(null) }} />
        {goal !== '' && goal !== 'maintain' && <GoalRateControl idPrefix="standalone" value={rate} onChange={(value) => { setRate(value); setResult(null); setError(null) }} />}
        <ActivityLevelSelector value={activity} onChange={(value) => { setActivity(value); setResult(null); setError(null) }} />
        {error && <p role="alert" className="mt-4 rounded-xl bg-danger-soft px-4 py-3 text-sm leading-6 text-danger">{error}</p>}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={reset} disabled={busy} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-3 text-sm font-medium text-muted transition hover:bg-elevated disabled:opacity-50"><RotateCcw size={15} /> Reset</button>
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white shadow-card transition hover:brightness-95 focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-50"><Sparkles size={16} />{busy ? 'Calculating…' : 'Calculate'}</button>
        </div>
      </form>
    </section>
    {result && activity && <NutritionCalculationResults result={result} activityLevel={activity} standalone />}
  </div>
}
