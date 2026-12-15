import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react'
import AddIntakeModal from '../components/AddIntakeModal'
import DailyNutritionSummary from '../components/DailyNutritionSummary'
import EditIntakeModal from '../components/EditIntakeModal'
import IntakeList from '../components/IntakeList'
import PageHeading from '../components/PageHeading'
import { createIntake, deleteIntake, estimateIntake, fetchIntakesForDate, updateIntake } from '../services/intakeService'
import type { EstimateResponse, Intake, IntakeItemInput, MealType } from '../types/intake'

function localDateString(date: Date) {
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

function shiftDate(date: string, days: number) {
  const [year, month, day] = date.split('-').map(Number)
  const shifted = new Date(year, month - 1, day + days)
  return localDateString(shifted)
}

function dateTitle(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  return new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(year, month - 1, day))
}

export default function CalorieShalorie() {
  const location = useLocation()
  const diaryDateFromSummary = (location.state as { diaryDate?: string } | null)?.diaryDate
  const [selectedDate, setSelectedDate] = useState(() => diaryDateFromSummary && /^\d{4}-\d{2}-\d{2}$/.test(diaryDateFromSummary) ? diaryDateFromSummary : localDateString(new Date()))
  const [intakes, setIntakes] = useState<Intake[]>([])
  const [loading, setLoading] = useState(true)
  const [listError, setListError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [editingIntake, setEditingIntake] = useState<Intake | null>(null)
  const [editSaving, setEditSaving] = useState(false)
  const [editError, setEditError] = useState<string | null>(null)
  const [deletingIntake, setDeletingIntake] = useState<Intake | null>(null)
  const [deleteSaving, setDeleteSaving] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setListError(null)
    try {
      setIntakes(await fetchIntakesForDate(selectedDate))
    } catch (error) {
      setListError(error instanceof Error ? error.message : 'Could not load entries. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }, [selectedDate])

  useEffect(() => { void load() }, [load])

  async function saveIntake(input: { mealType: MealType; description: string; loggedAt: string; estimate: EstimateResponse; items: IntakeItemInput[] }) {
    setSaving(true)
    setSaveError(null)
    try {
      await createIntake(input)
      const intakeDate = localDateString(new Date(input.loggedAt))
      setModalOpen(false)
      if (intakeDate === selectedDate) await load()
      else setSelectedDate(intakeDate)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save this intake. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function saveEdit(patch: { meal_type: MealType; logged_at: string; user_log: string; items?: IntakeItemInput[] }) {
    if (!editingIntake) return
    setEditSaving(true)
    setEditError(null)
    try {
      const updated = await updateIntake(editingIntake.id, patch)
      const updatedDate = localDateString(new Date(updated.logged_at))
      setEditingIntake(null)
      if (updatedDate !== selectedDate) setSelectedDate(updatedDate)
      else await load()
    } catch (error) {
      setEditError(error instanceof Error ? error.message : 'Could not update this intake. Please try again.')
    } finally {
      setEditSaving(false)
    }
  }

  async function confirmDelete() {
    if (!deletingIntake) return
    setDeleteSaving(true)
    setDeleteError(null)
    try {
      await deleteIntake(deletingIntake.id)
      setDeletingIntake(null)
      await load()
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not delete this intake. Please try again.')
    } finally {
      setDeleteSaving(false)
    }
  }

  const dailyNutrition = intakes.find((intake) => intake.daily_nutrition)?.daily_nutrition

  return (
    <main className="min-h-screen bg-paper px-4 pb-12 pt-5 text-ink sm:px-6 sm:pt-7 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <PageHeading kicker="A day in your food journal" title={dateTitle(selectedDate)} description="A small record of what nourished you.">
          <div className="flex w-fit items-center gap-1 self-start rounded-full border border-line bg-surface p-1 shadow-card sm:self-auto">
            <button onClick={() => setSelectedDate((date) => shiftDate(date, -1))} aria-label="Previous day" className="rounded-full p-2.5 text-muted transition-colors hover:bg-elevated hover:text-ink"><ArrowLeft size={18} /></button>
            <input aria-label="Selected date" type="date" value={selectedDate} onChange={(event) => { if (event.target.value) setSelectedDate(event.target.value) }} className="w-[132px] bg-transparent px-1 font-sans text-sm text-ink outline-none" />
            <button onClick={() => setSelectedDate((date) => shiftDate(date, 1))} aria-label="Next day" className="rounded-full p-2.5 text-muted transition-colors hover:bg-elevated hover:text-ink"><ArrowRight size={18} /></button>
          </div>
        </PageHeading>

        {!loading && !listError && intakes.length > 0 && <DailyNutritionSummary daily={dailyNutrition} mealCount={intakes.length} />}

        <section className="mt-9 sm:mt-11" aria-label="Intake entries">
          <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
            <div><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">The day’s table</p><h2 className="mt-1 font-display text-2xl font-medium tracking-tight text-ink sm:text-[1.8rem]">Meals & moments <span className="font-sans text-base font-normal text-muted">{!loading && !listError ? `· ${intakes.length}` : ''}</span></h2></div>
            <button onClick={() => { setSaveError(null); setModalOpen(true) }} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-accent px-4 py-3 font-sans text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:brightness-95 focus-visible:outline-offset-4 sm:px-5"><Plus size={17} strokeWidth={2.3} /><span className="hidden sm:inline">Add intake</span><span className="sm:hidden">Add</span></button>
          </div>
          <IntakeList intakes={intakes} loading={loading} error={listError} onRetry={() => void load()}
            onEdit={(intake) => { setEditError(null); setEditingIntake(intake) }}
            onDelete={(intake) => { setDeleteError(null); setDeletingIntake(intake) }} />
        </section>
        <footer className="mt-7 text-center font-sans text-xs text-muted">A personal record, kept just for you.</footer>
      </div>

      {modalOpen && <AddIntakeModal selectedDate={selectedDate} onClose={() => setModalOpen(false)} onEstimate={estimateIntake} onSave={saveIntake} saving={saving} error={saveError} />}
      {editingIntake && <EditIntakeModal intake={editingIntake} onClose={() => setEditingIntake(null)} onSave={saveEdit} saving={editSaving} error={editError} />}
      {deletingIntake && <div className="fixed inset-0 z-30 flex items-end justify-center bg-ink/50 p-0 backdrop-blur-[3px] sm:items-center sm:p-5">
        <section role="alertdialog" aria-modal="true" aria-labelledby="delete-intake-title" className="w-full rounded-t-[1.8rem] border border-line bg-surface p-6 shadow-soft sm:max-w-md sm:rounded-[1.8rem] sm:p-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-danger-soft text-danger"><Trash2 size={19} /></div>
          <h2 id="delete-intake-title" className="mt-4 font-display text-2xl font-medium text-ink">Remove this entry?</h2>
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">{deletingIntake.user_log || 'This food entry'} will be removed from your journal.</p>
          {deleteError && <p role="alert" className="mt-4 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">{deleteError}</p>}
          <div className="mt-6 flex justify-end gap-2">
            <button onClick={() => setDeletingIntake(null)} disabled={deleteSaving} className="rounded-full px-5 py-3 font-sans text-sm font-medium text-muted transition-colors hover:bg-elevated disabled:opacity-50">Keep it</button>
            <button onClick={() => void confirmDelete()} disabled={deleteSaving} className="rounded-full bg-danger px-5 py-3 font-sans text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60">{deleteSaving ? 'Removing…' : 'Remove entry'}</button>
          </div>
        </section>
      </div>}
    </main>
  )
}
