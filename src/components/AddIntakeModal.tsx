import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, Plus, Sparkles, Trash2, X } from 'lucide-react'
import type { EstimateResponse, IntakeItemInput, MealType } from '../types/intake'

const meals: { value: MealType; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
]

function localIsoWithOffset(value: string) {
  const date = new Date(value)
  const offset = -date.getTimezoneOffset()
  const sign = offset >= 0 ? '+' : '-'
  const hours = String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0')
  const minutes = String(Math.abs(offset) % 60).padStart(2, '0')
  return `${value}:00${sign}${hours}:${minutes}`
}

function defaultLoggedAt(selectedDate: string) {
  const [year, month, day] = selectedDate.split('-').map(Number)
  const now = new Date()
  const date = new Date(year, month - 1, day, now.getHours(), now.getMinutes())
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function newItem(): IntakeItemInput {
  return { food: '', quantity: null, unit: '', calorie: 0, protein: 0, carbs: null, fat: null, fiber: null, other_macros: {} }
}

function invalidOptionalMacro(value: number | null | undefined) {
  return value != null && (!Number.isFinite(value) || value < 0)
}

export default function AddIntakeModal({ selectedDate, onClose, onEstimate, onSave, saving, error }: {
  selectedDate: string
  onClose: () => void
  onEstimate: (description: string) => Promise<EstimateResponse>
  onSave: (intake: { mealType: MealType; description: string; loggedAt: string; estimate: EstimateResponse; items: IntakeItemInput[] }) => Promise<void>
  saving: boolean
  error: string | null
}) {
  const [step, setStep] = useState<'details' | 'review'>('details')
  const [mealType, setMealType] = useState<MealType>('breakfast')
  const [description, setDescription] = useState('')
  const [loggedAt, setLoggedAt] = useState(() => defaultLoggedAt(selectedDate))
  const [estimate, setEstimate] = useState<EstimateResponse | null>(null)
  const [items, setItems] = useState<IntakeItemInput[]>([])
  const [estimating, setEstimating] = useState(false)
  const [requestError, setRequestError] = useState<string | null>(null)
  const [validation, setValidation] = useState<string | null>(null)
  const busy = estimating || saving

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape' && !busy) onClose() }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, busy])

  function validateDetails() {
    if (!description.trim()) return 'Add a short description of what you ate.'
    if (!loggedAt || Number.isNaN(new Date(loggedAt).getTime())) return 'Choose a valid date and time.'
    return null
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidation(null)
    setRequestError(null)

    if (step === 'details') {
      const issue = validateDetails()
      if (issue) {
        setValidation(issue)
        return
      }
      setEstimating(true)
      try {
        const result = await onEstimate(description.trim())
        setEstimate(result)
        setItems(result.items.map((item) => ({ ...item, carbs: item.carbs ?? null, fat: item.fat ?? null, fiber: item.fiber ?? null, other_macros: item.other_macros ? { ...item.other_macros } : null })))
        setStep('review')
      } catch (estimateError) {
        setRequestError(estimateError instanceof Error ? estimateError.message : 'Could not estimate this intake. Please try again.')
      } finally {
        setEstimating(false)
      }
      return
    }

    if (!estimate) return
    if (items.length === 0) {
      setValidation('Keep at least one food item in the intake.')
      return
    }
    if (items.some((item) => !item.food.trim() || !Number.isFinite(item.calorie) || item.calorie < 0 || !Number.isFinite(item.protein) || item.protein < 0 || (item.quantity != null && (!Number.isFinite(item.quantity) || item.quantity < 0)) || invalidOptionalMacro(item.carbs) || invalidOptionalMacro(item.fat) || invalidOptionalMacro(item.fiber))) {
      setValidation('Each item needs a food name and valid non-negative nutrition values.')
      return
    }
    await onSave({ mealType, description: description.trim(), loggedAt: localIsoWithOffset(loggedAt), estimate, items: items.map((item) => ({ ...item, food: item.food.trim(), unit: item.unit?.trim() || null })) })
  }

  function updateItem(index: number, changes: Partial<IntakeItemInput>) {
    setItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...changes } : item))
  }

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-ink/35 p-0 backdrop-blur-[2px] sm:items-center sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="add-intake-title" className="max-h-[94vh] w-full overflow-y-auto rounded-t-[1.8rem] border border-line bg-surface p-5 shadow-soft sm:max-w-xl sm:rounded-[1.8rem] sm:p-7">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-accent">{step === 'details' ? 'NEW ENTRY' : 'REVIEW ESTIMATE'}</p>
            <h2 id="add-intake-title" className="mt-1 font-display text-2xl font-medium tracking-tight text-ink">{step === 'details' ? 'Add intake' : 'Check the details'}</h2>
          </div>
          <button type="button" onClick={onClose} disabled={busy} aria-label="Close dialog" className="rounded-full p-2 text-muted hover:bg-elevated disabled:opacity-50"><X size={20} /></button>
        </div>
        <form onSubmit={submit} className="space-y-5">
          {step === 'details' ? <>
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-ink">Meal</legend>
              <div className="grid grid-cols-4 gap-2">
                {meals.map((meal) => (
                  <button key={meal.value} type="button" onClick={() => setMealType(meal.value)} aria-pressed={mealType === meal.value}
                    className={`rounded-xl border px-2 py-2.5 text-xs font-medium transition-colors sm:text-sm ${mealType === meal.value ? 'border-sage bg-sage/20 text-ink' : 'border-line text-muted hover:border-muted'}`}>
                    {meal.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="block text-sm font-medium text-ink" htmlFor="food-description">
              What did you eat?
              <textarea id="food-description" value={description} onChange={(event) => setDescription(event.target.value)} rows={4} maxLength={2000} required
                placeholder="2 chapatis, around 250g homemade aloo gobi and a small bowl of curd."
                className="mt-2 block w-full resize-y rounded-2xl border border-line bg-paper px-4 py-3 text-[15px] font-normal leading-6 text-ink outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/15" />
              <span className="mt-1 block text-right text-xs font-normal text-muted">{description.length}/2000</span>
            </label>
            <label className="block text-sm font-medium text-ink" htmlFor="logged-at">Date and time
              <input id="logged-at" type="datetime-local" value={loggedAt} onChange={(event) => setLoggedAt(event.target.value)} required
                className="mt-2 block w-full rounded-xl border border-line bg-paper px-4 py-3 text-[15px] font-normal text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15" />
            </label>
          </> : <>
            <div className="rounded-2xl bg-elevated p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold capitalize text-ink">{mealType}</p>
                <button type="button" onClick={() => { setStep('details'); setValidation(null); setRequestError(null) }} className="text-sm font-medium text-accent hover:underline">Edit description</button>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-body">{description}</p>
              <div className="mt-3 flex gap-4 text-sm">
                <span><strong className="text-ink">{Math.round(estimate?.total_calories ?? 0)} kcal</strong><span className="ml-1 text-muted">calories</span></span>
                <span><strong className="text-ink">{Number(estimate?.total_protein ?? 0).toFixed(1)} g</strong><span className="ml-1 text-muted">protein</span></span>
              </div>
              {estimate?.estimation_notes && <p className="mt-3 text-xs leading-5 text-muted">{estimate.estimation_notes}</p>}
            </div>
            <div className="space-y-3">
              {items.map((item, index) => (
                <fieldset key={index} className="rounded-2xl border border-line bg-paper/40 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <legend className="text-sm font-semibold text-ink">Food {index + 1}</legend>
                    <button type="button" onClick={() => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove item ${index + 1}`} className="rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger"><Trash2 size={16} /></button>
                  </div>
                  <label className="block text-xs font-medium text-muted">Food name
                    <input value={item.food} onChange={(event) => updateItem(index, { food: event.target.value })} required className="mt-1 block w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15" />
                  </label>
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <label className="text-xs font-medium text-muted">Quantity
                      <input type="number" min="0" step="0.001" value={item.quantity ?? ''} onChange={(event) => updateItem(index, { quantity: event.target.value === '' ? null : Number(event.target.value) })} className="mt-1 block w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15" />
                    </label>
                    <label className="text-xs font-medium text-muted">Unit
                      <input value={item.unit ?? ''} onChange={(event) => updateItem(index, { unit: event.target.value })} placeholder="g, pieces…" className="mt-1 block w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15" />
                    </label>
                    <label className="text-xs font-medium text-muted">Calories
                      <input type="number" min="0" step="0.001" required value={item.calorie} onChange={(event) => updateItem(index, { calorie: Number(event.target.value) })} className="mt-1 block w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15" />
                    </label>
                    <label className="text-xs font-medium text-muted">Protein (g)
                      <input type="number" min="0" step="0.001" required value={item.protein} onChange={(event) => updateItem(index, { protein: Number(event.target.value) })} className="mt-1 block w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15" />
                    </label>
                  </div>
                  <details className="mt-3 rounded-xl border border-line/80 bg-surface/70 px-3 py-2.5">
                    <summary className="cursor-pointer text-xs font-semibold text-muted">Carbohydrates, fat and fibre <span className="font-normal">(optional)</span></summary>
                    <div className="mt-3 grid grid-cols-3 gap-2.5">
                      <label className="text-xs font-medium text-muted">Carbs (g)
                        <input type="number" min="0" step="0.001" value={item.carbs ?? ''} onChange={(event) => updateItem(index, { carbs: event.target.value.trim() === '' ? null : Number(event.target.value) })} placeholder="—" className="mt-1 block w-full rounded-lg border border-line bg-paper px-2.5 py-2 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15" />
                      </label>
                      <label className="text-xs font-medium text-muted">Fat (g)
                        <input type="number" min="0" step="0.001" value={item.fat ?? ''} onChange={(event) => updateItem(index, { fat: event.target.value.trim() === '' ? null : Number(event.target.value) })} placeholder="—" className="mt-1 block w-full rounded-lg border border-line bg-paper px-2.5 py-2 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15" />
                      </label>
                      <label className="text-xs font-medium text-muted">Fibre (g)
                        <input type="number" min="0" step="0.001" value={item.fiber ?? ''} onChange={(event) => updateItem(index, { fiber: event.target.value.trim() === '' ? null : Number(event.target.value) })} placeholder="—" className="mt-1 block w-full rounded-lg border border-line bg-paper px-2.5 py-2 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15" />
                      </label>
                    </div>
                  </details>
                  {item.other_macros && Object.keys(item.other_macros).length > 0 && <p className="mt-3 text-xs text-muted">Other macros: {Object.entries(item.other_macros).map(([name, value]) => `${name} ${value}g`).join(' · ')}</p>}
                </fieldset>
              ))}
              <button type="button" onClick={() => setItems((current) => [...current, newItem()])} className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm font-medium text-muted hover:bg-elevated"><Plus size={16} /> Add food item</button>
            </div>
            <p className="text-xs leading-5 text-muted">Review the estimate. Tracc recalculates totals from the saved items.</p>
          </>}

          {(validation || error || requestError) && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm leading-5 text-danger">{validation || error || requestError}</p>}
          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button type="button" onClick={step === 'review' ? () => { setStep('details'); setValidation(null) } : onClose} disabled={busy} className="rounded-full px-5 py-3 text-sm font-medium text-muted hover:bg-elevated disabled:opacity-50">
              {step === 'review' ? <span className="inline-flex items-center gap-1"><ArrowLeft size={15} /> Back</span> : 'Cancel'}
            </button>
            <button type="submit" disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white hover:brightness-95 disabled:cursor-wait disabled:opacity-60">
              {step === 'details' ? <><Sparkles size={16} />{estimating ? 'Estimating…' : 'Estimate nutrition'}</> : saving ? 'Saving…' : 'Save intake'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
