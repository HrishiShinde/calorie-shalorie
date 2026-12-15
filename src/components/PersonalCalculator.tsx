import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react'
import NutritionCalculationResults from './NutritionCalculationResults'
import NutritionProfileSection from './NutritionProfileSection'
import ActivityLevelSelector from './ActivityLevelSelector'
import GoalSelector from './GoalSelector'
import GoalRateControl from './GoalRateControl'
import { resolveGoalRate } from '../lib/calculatorValidation'
import { activityLevelOptions, calculatePersonalNutrition, fetchNutritionProfile, fetchPersonalCalculatorData } from '../services/nutritionService'
import type { TraccApiError } from '../services/traccAuthService'
import type { ActivityLevel, NutritionGoal, NutritionProfile, PersonalCalculatorData, PersonalCalculatorResponse, PersonalCalculationResponse } from '../types/nutrition'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isActivityLevel(value: unknown): value is ActivityLevel {
  return activityLevelOptions.some((option) => option.value === value)
}

function personalResponseFromError(error: unknown): PersonalCalculatorResponse | null {
  const data = (error as TraccApiError | null)?.data
  if (!isRecord(data) || !isRecord(data.available_data)) return null
  const levels = Array.isArray(data.activity_levels) ? data.activity_levels.filter(isActivityLevel) : []
  return {
    available_data: data.available_data as unknown as PersonalCalculatorData,
    missing: Array.isArray(data.missing) ? data.missing.filter((value): value is string => typeof value === 'string') : [],
    activity_levels: levels,
  }
}

function missingLabel(value: string) {
  const labels: Record<string, string> = {
    date_of_birth: 'Date of birth (needed to determine age)',
    under_18: 'Age must be 18 or older',
    gender: 'Sex supported by the calculation (M or F)',
    height_cm: 'Height',
    current_weight: 'Latest weight log',
    weight_kg: 'Latest weight log',
    activity_level: 'Activity level (choose below)',
  }
  return labels[value] ?? value.replace(/_/g, ' ')
}

function personDataIsComplete(data: PersonalCalculatorData | null, missing: string[]) {
  if (!data || data.age == null || data.age < 18 || (data.sex !== 'M' && data.sex !== 'F') || data.height_cm == null || data.weight_kg == null) return false
  return missing.every((item) => item === 'activity_level')
}

function formatMeasurement(value: number | string | null, unit: string) {
  if (value == null || !Number.isFinite(Number(value))) return 'Not available'
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(Number(value))} ${unit}`
}

export default function PersonalCalculator() {
  const [personalData, setPersonalData] = useState<PersonalCalculatorData | null>(null)
  const [missing, setMissing] = useState<string[]>([])
  const [dataLoading, setDataLoading] = useState(true)
  const [dataError, setDataError] = useState<string | null>(null)
  const [profile, setProfile] = useState<NutritionProfile | null>(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [activityLevel, setActivityLevel] = useState<ActivityLevel | ''>('')
  const [goal, setGoal] = useState<NutritionGoal | ''>('')
  const [goalRate, setGoalRate] = useState('')
  const [calculation, setCalculation] = useState<PersonalCalculationResponse | null>(null)
  const [calculating, setCalculating] = useState(false)
  const [calculationError, setCalculationError] = useState<string | null>(null)

  const loadPersonalData = useCallback(async () => {
    setDataLoading(true)
    setDataError(null)
    try {
      const response = await fetchPersonalCalculatorData()
      setPersonalData(response.available_data)
      setMissing(response.missing)
    } catch (error) {
      const partial = personalResponseFromError(error)
      if (partial) {
        setPersonalData(partial.available_data)
        setMissing(partial.missing)
      } else {
        setDataError(error instanceof Error ? error.message : 'Could not load your Tracc information. Try again.')
      }
    } finally {
      setDataLoading(false)
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    setProfileLoading(true)
    setProfileError(null)
    try {
      const response = await fetchNutritionProfile()
      setProfile(response.profile)
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Could not load your nutrition profile.')
      throw error
    } finally {
      setProfileLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadPersonalData()
    void refreshProfile().catch(() => undefined)
  }, [loadPersonalData, refreshProfile])

  async function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setCalculationError(null)
    setCalculation(null)
    if (!personDataIsComplete(personalData, missing)) {
      setCalculationError('Update your Tracc profile and add a weight log before calculating.')
      return
    }
    if (!activityLevel || !goal) {
      setCalculationError('Choose an activity level and goal to continue.')
      return
    }
    const rate = goal === 'maintain' ? null : resolveGoalRate(goalRate)
    if (goal !== 'maintain' && rate == null) {
      setCalculationError('Enter a rate greater than 0 and no more than 0.50 kg/week, with up to two decimal places.')
      return
    }

    setCalculating(true)
    try {
      const result = await calculatePersonalNutrition({
        goal,
        activity_level: activityLevel,
        ...(goal === 'maintain' ? {} : { goal_rate: rate! }),
      })
      setCalculation(result)
      setPersonalData(result.source_data)
      setProfile(result.profile)
    } catch (error) {
      setCalculationError(error instanceof Error ? error.message : 'Could not calculate nutrition recommendations. Please try again.')
    } finally {
      setCalculating(false)
    }
  }

  const bodyMissing = missing.filter((item) => item !== 'activity_level')
  const personalReady = personDataIsComplete(personalData, missing)
  return (
    <div>
      <section className="mt-7 rounded-[1.7rem] border border-line bg-surface p-5 shadow-card sm:p-6" aria-labelledby="personal-data-heading">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sage">From Tracc</p>
            <h2 id="personal-data-heading" className="mt-1 font-display text-2xl font-medium tracking-tight text-ink">Information used for your calculation</h2>
            <p className="mt-1 text-sm leading-6 text-muted">Personal estimates use your profile and latest weight log. Activity level is selected below and is not saved to your profile.</p>
          </div>
          <button type="button" onClick={() => { setCalculation(null); void loadPersonalData() }} disabled={dataLoading} className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-elevated hover:text-ink disabled:opacity-50">
            <RefreshCw size={15} className={dataLoading ? 'animate-spin' : ''} /> Refresh information
          </button>
        </div>

        {dataLoading && <p className="mt-5 text-sm text-muted" role="status">Loading profile and latest weight log…</p>}
        {dataError && <div role="alert" className="mt-5 rounded-xl bg-danger-soft px-4 py-3 text-sm leading-6 text-danger">{dataError}</div>}
        {!dataLoading && personalData && <>
          <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { label: 'Age', value: personalData.age == null ? 'Not available' : `${personalData.age} years` },
              { label: 'Sex', value: personalData.sex === 'M' ? 'M' : personalData.sex === 'F' ? 'F' : 'Not available' },
              { label: 'Height', value: formatMeasurement(personalData.height_cm, 'cm') },
              { label: 'Latest weight', value: formatMeasurement(personalData.weight_kg, 'kg') },
              { label: 'Weight log date', value: personalData.weight_date ?? 'Not available' },
            ].map(({ label, value }) => <div key={label} className="rounded-xl bg-elevated px-3 py-3">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</dt>
              <dd className="mt-1 text-sm font-semibold text-ink">{value}</dd>
            </div>)}
          </dl>
          {bodyMissing.length > 0 && <div className="mt-4 rounded-2xl border border-honey/50 bg-honey/10 p-4">
            <div className="flex items-start gap-2.5"><AlertCircle size={18} className="mt-0.5 shrink-0 text-honey" /><div>
              <h3 className="text-sm font-semibold text-ink">Some information is needed</h3>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-body">{bodyMissing.map((item, index) => <li key={`${item}-${index}`}>{missingLabel(item)}</li>)}</ul>
              <p className="mt-2 text-sm leading-6 text-muted">Update your Tracc profile or add a weight log. The calculator does not fill in missing body information.</p>
            </div></div>
          </div>}
          {personalReady && !dataError && <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-sage"><CheckCircle2 size={16} /> Your required Tracc information is available.</p>}
        </>}
      </section>

      <form onSubmit={calculate} className="mt-6 rounded-[1.7rem] border border-line bg-surface p-5 shadow-card sm:p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">Personal calculator</p>
        <h2 className="mt-1 font-display text-2xl font-medium tracking-tight text-ink">Shape your calculation</h2>
        <p className="mt-1 text-sm leading-6 text-muted">Tracc calculates using the profile and weight information shown above.</p>

        <div className="mt-5 space-y-6">
          <GoalSelector value={goal} onChange={(value) => { setGoal(value); setGoalRate(''); setCalculation(null); setCalculationError(null) }} />
          {goal !== '' && goal !== 'maintain' && <GoalRateControl idPrefix="personal" value={goalRate} onChange={(value) => { setGoalRate(value); setCalculation(null); setCalculationError(null) }} />}
          <ActivityLevelSelector value={activityLevel} onChange={(value) => { setActivityLevel(value); setCalculation(null); setCalculationError(null) }} />
        </div>

        {calculationError && <p role="alert" className="mt-4 rounded-xl bg-danger-soft px-4 py-3 text-sm leading-6 text-danger">{calculationError}</p>}
        <div className="mt-5 flex justify-end">
          <button type="submit" disabled={calculating || dataLoading || Boolean(dataError) || !personalReady} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50">
            {calculating && <RefreshCw size={15} className="animate-spin" />}{calculating ? 'Calculating…' : 'Calculate recommendations'}
          </button>
        </div>
      </form>

      {calculation && <>
        <div className="mt-5 rounded-xl bg-sage/15 px-4 py-3 text-sm leading-6 text-ink"><strong className="font-semibold">Recommendations updated.</strong> Your active targets have not changed. Review the suggested values and apply them explicitly if you want to replace your current targets.</div>
        <NutritionCalculationResults result={calculation} activityLevel={activityLevel as ActivityLevel} />
      </>}

      <NutritionProfileSection profile={profile} loading={profileLoading} error={profileError} onRefresh={refreshProfile} />
    </div>
  )
}
