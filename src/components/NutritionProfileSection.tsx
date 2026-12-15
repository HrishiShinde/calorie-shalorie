import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Check, ChevronDown, RefreshCw, Sparkles } from 'lucide-react'
import { applyRecommendedTargets, updateActiveTargets } from '../services/nutritionService'
import type { ActiveTargetKey, ActiveTargetUpdate, NutritionProfile } from '../types/nutrition'

const targetFields: { key: ActiveTargetKey; label: string; unit: string }[] = [
  { key: 'calories_target', label: 'Calories', unit: 'kcal' },
  { key: 'protein_target', label: 'Protein', unit: 'g' },
  { key: 'carbs_target', label: 'Carbohydrates', unit: 'g' },
  { key: 'fat_target', label: 'Fat', unit: 'g' },
  { key: 'fiber_target', label: 'Fibre', unit: 'g' },
]

const recommendationFields = [
  { key: 'recommended_calories', label: 'Calories', unit: 'kcal' },
  { key: 'recommended_protein', label: 'Protein', unit: 'g' },
  { key: 'recommended_carbs', label: 'Carbohydrates', unit: 'g' },
  { key: 'recommended_fat', label: 'Fat', unit: 'g' },
  { key: 'recommended_fiber', label: 'Fibre', unit: 'g' },
] as const

type TargetDraft = Record<ActiveTargetKey, string>

function draftFromProfile(profile: NutritionProfile | null): TargetDraft {
  return Object.fromEntries(targetFields.map(({ key }) => [key, profile?.[key] == null ? '' : String(profile[key])])) as TargetDraft
}

function formatRecommendedTarget(value: string | number | null, unit: string) {
  if (value == null || !Number.isFinite(Number(value))) return '—'
  const nearest = unit === 'kcal' ? 10 : 1
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(Math.round(Number(value) / nearest) * nearest)
}

export default function NutritionProfileSection({ profile, loading, error, onRefresh }: {
  profile: NutritionProfile | null
  loading: boolean
  error: string | null
  onRefresh: () => Promise<void>
}) {
  const [draft, setDraft] = useState<TargetDraft>(() => draftFromProfile(profile))
  const [dirty, setDirty] = useState<Set<ActiveTargetKey>>(() => new Set())
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [confirmApply, setConfirmApply] = useState(false)
  const [applying, setApplying] = useState(false)
  const [applyError, setApplyError] = useState<string | null>(null)
  const [applySuccess, setApplySuccess] = useState(false)

  useEffect(() => {
    setDraft(draftFromProfile(profile))
    setDirty(new Set())
  }, [profile])

  const recommendationValues = recommendationFields.map(({ key }) => profile?.[key] ?? null)
  const hasRecommendations = recommendationValues.every((value) => value != null && Number.isFinite(Number(value)))

  function changeTarget(key: ActiveTargetKey, value: string) {
    setDraft((current) => ({ ...current, [key]: value }))
    setDirty((current) => new Set(current).add(key))
    setSaveError(null)
    setSaveSuccess(false)
  }

  function resetDraft() {
    setDraft(draftFromProfile(profile))
    setDirty(new Set())
    setSaveError(null)
    setSaveSuccess(false)
  }

  async function saveTargets(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!dirty.size) return
    setSaveError(null)
    setSaveSuccess(false)

    const patch: ActiveTargetUpdate = {}
    for (const key of dirty) {
      const raw = draft[key].trim()
      const value = Number(raw)
      if (!raw || !Number.isFinite(value) || value < 0) {
        setSaveError('Enter a valid non-negative number for each target you changed.')
        return
      }
      patch[key] = value
    }

    setSaving(true)
    try {
      await updateActiveTargets(patch)
      setSaveSuccess(true)
      setDirty(new Set())
      try {
        await onRefresh()
      } catch {
        setSaveError('Your targets were saved, but the profile could not refresh. Use Refresh to reload them.')
      }
    } catch (requestError) {
      setSaveError(requestError instanceof Error ? requestError.message : 'Could not save your targets. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function confirmApplyRecommendations() {
    setApplying(true)
    setApplyError(null)
    setApplySuccess(false)
    try {
      await applyRecommendedTargets()
      await onRefresh()
      setConfirmApply(false)
      setApplySuccess(true)
    } catch (requestError) {
      setApplyError(requestError instanceof Error ? requestError.message : 'Could not apply these recommendations. Please try again.')
    } finally {
      setApplying(false)
    }
  }

  return (
    <section className="mt-8 rounded-[1.7rem] border border-line bg-surface p-5 shadow-card sm:p-6" aria-labelledby="nutrition-profile-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sage">Your nutrition profile</p>
          <h2 id="nutrition-profile-heading" className="mt-1 font-display text-2xl font-medium tracking-tight text-ink">Active targets</h2>
          <p className="mt-1 max-w-xl text-sm leading-6 text-muted">These are your current daily goals. Edit individual values here, separately from calculator recommendations.</p>
        </div>
        <button type="button" onClick={() => void onRefresh()} disabled={loading} className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-elevated hover:text-ink disabled:opacity-50">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-danger-soft px-4 py-3 text-sm leading-5 text-danger">{error}</p>}
      {loading && <p className="mt-4 text-sm text-muted" role="status">Loading your nutrition profile…</p>}
      {!profile?.targets_configured && !loading && <p className="mt-4 rounded-xl bg-elevated px-4 py-3 text-sm leading-6 text-body">No active targets are configured yet. Calculate recommendations above or enter your own targets below.</p>}

      <form onSubmit={saveTargets} className="mt-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {targetFields.map(({ key, label, unit }) => (
            <label key={key} htmlFor={key} className="block text-xs font-semibold text-muted">
              {label} <span className="font-normal">({unit})</span>
              <input id={key} type="number" min="0" step="0.01" inputMode="decimal" value={draft[key]} onChange={(event) => changeTarget(key, event.target.value)} placeholder="Set target"
                className="mt-1.5 block w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm font-medium text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15" />
            </label>
          ))}
        </div>
        {(saveError || saveSuccess) && <p role={saveError ? 'alert' : 'status'} className={`mt-3 text-sm ${saveError ? 'text-danger' : 'text-sage'}`}>{saveError || 'Active targets saved.'}</p>}
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          {dirty.size > 0 && <button type="button" onClick={resetDraft} disabled={saving} className="rounded-full px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-elevated disabled:opacity-50">Cancel edits</button>}
          <button type="submit" disabled={!dirty.size || saving} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50">
            {saving ? <RefreshCw size={15} className="animate-spin" /> : null}{saving ? 'Saving…' : 'Save target changes'}
          </button>
        </div>
      </form>

      <div className="mt-7 border-t border-line pt-6">
        <div className="flex items-center gap-2"><Sparkles size={16} className="text-honey" /><h3 className="font-display text-xl font-medium text-ink">Recommended targets</h3></div>
        {hasRecommendations ? <>
          <p className="mt-1 text-sm text-muted">Suggestions from your most recent personal calculation. Applying them will update active targets while keeping these recommendations.</p>
          <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {recommendationFields.map(({ key, label, unit }) => <div key={key} className="rounded-xl bg-elevated px-3 py-3">
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-muted">{label}</dt>
              <dd className="mt-1 font-sans text-lg font-semibold tabular-nums text-sage">{formatRecommendedTarget(profile?.[key] ?? null, unit)} <span className="text-xs font-medium text-muted">{unit}</span></dd>
            </div>)}
          </dl>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs leading-5 text-muted">Recommendations never change active targets until you apply them.</p>
          <button type="button" onClick={() => { setConfirmApply(true); setApplyError(null); setApplySuccess(false) }} disabled={confirmApply || applying || dirty.size > 0 || saving} className="rounded-full border border-sage px-4 py-2.5 text-sm font-semibold text-sage transition-colors hover:bg-sage/15 disabled:opacity-50">Apply recommended targets</button>
          </div>
          {confirmApply && <div role="alertdialog" aria-labelledby="apply-recommendations-title" aria-describedby="apply-recommendations-description" className="mt-4 rounded-2xl border border-sage/40 bg-sage/10 p-4">
            <h4 id="apply-recommendations-title" className="font-semibold text-ink">Apply these targets?</h4>
            <p id="apply-recommendations-description" className="mt-1 text-sm leading-6 text-body">{profile?.targets_configured ? 'This will replace your current active nutrition targets.' : 'This will set these values as your active nutrition targets.'} Your recommendations will remain available.</p>
            {applyError && <p role="alert" className="mt-3 text-sm text-danger">{applyError}</p>}
            <div className="mt-3 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmApply(false)} disabled={applying} className="rounded-full px-4 py-2 text-sm font-medium text-muted hover:bg-surface disabled:opacity-50">Cancel</button>
              <button type="button" onClick={() => void confirmApplyRecommendations()} disabled={applying} className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white hover:brightness-95 disabled:opacity-50">{applying ? 'Applying…' : 'Confirm and apply'}</button>
            </div>
          </div>}
          {applySuccess && <p role="status" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-sage"><Check size={16} /> Recommended values are now your active targets.</p>}
        </> : <p className="mt-2 text-sm leading-6 text-muted">No complete calculator recommendations yet. Run a personal calculation to create recommendations before applying them.</p>}
        <details className="mt-4 text-sm text-muted">
          <summary className="inline-flex cursor-pointer items-center gap-1 font-medium hover:text-ink"><ChevronDown size={15} /> How the two target sets work</summary>
          <p className="mt-2 max-w-2xl leading-6">Active targets are the goals you use. Recommended targets are calculated suggestions. You can configure active targets manually without calculating, and calculating never applies recommendations automatically.</p>
        </details>
      </div>
    </section>
  )
}
