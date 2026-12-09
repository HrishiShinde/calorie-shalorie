import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Leaf, LogOut, Plus, Trash2 } from 'lucide-react'
import AddIntakeModal from '../components/AddIntakeModal'
import EditIntakeModal from '../components/EditIntakeModal'
import IntakeList from '../components/IntakeList'
import ThemeToggle from '../components/ThemeToggle'
import { createIntake, deleteIntake, estimateIntake, fetchIntakesForDate, updateIntake } from '../services/intakeService'
import type { EstimateResponse, Intake, IntakeItemInput, MealType } from '../types/intake'
import type { TraccUser } from '../services/traccAuthService'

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

function total(intakes: Intake[], field: 'total_calories' | 'total_protein') {
  const known = intakes.map((intake) => intake[field]).filter((value): value is number => value != null)
  return known.length ? known.reduce((sum, value) => sum + value, 0) : null
}

function formatTotal(value: number | null, suffix: string) {
  if (value == null) return '—'
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(value)} ${suffix}`
}

export default function CalorieShalorie({ user, isDark, onToggleTheme, onSignOut }: {
  user: TraccUser
  isDark: boolean
  onToggleTheme: () => void
  onSignOut: () => void
}) {
  const [selectedDate, setSelectedDate] = useState(() => localDateString(new Date()))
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
      else setIntakes((current) => current.map((intake) => intake.id === updated.id ? updated : intake))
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
      setIntakes((current) => current.filter((intake) => intake.id !== deletingIntake.id))
      setDeletingIntake(null)
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not delete this intake. Please try again.')
    } finally {
      setDeleteSaving(false)
    }
  }

  const calories = total(intakes, 'total_calories')
  const protein = total(intakes, 'total_protein')

  return (
    <main className="min-h-screen bg-paper px-4 pb-12 pt-5 text-ink sm:px-6 sm:pt-8 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between rounded-2xl border border-stone-200/80 bg-white px-4 py-3 shadow-sm sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf2eb] text-accent"><Leaf size={19} /></div>
            <div className="min-w-0"><p className="truncate text-base font-bold tracking-tight text-ink sm:text-lg">Calorie Shalorie</p><p className="text-xs text-muted">Your personal food log</p></div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
            <div className="hidden items-center gap-2 border-l border-stone-200 pl-3 sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#edf2eb] text-xs font-semibold uppercase text-accent">{user.username.slice(0, 1)}</span>
              <span className="max-w-36 truncate text-sm font-medium text-ink">{user.username}</span>
            </div>
            <button onClick={onSignOut} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-muted hover:bg-stone-100 hover:text-ink" aria-label="Sign out" title="Sign out"><LogOut size={17} /><span className="hidden sm:inline">Sign out</span></button>
          </div>
        </header>

        <section className="mt-8 flex flex-col justify-between gap-5 sm:mt-12 sm:flex-row sm:items-end">
          <div><p className="text-sm font-medium uppercase tracking-[0.12em] text-muted">Your intake</p><h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{dateTitle(selectedDate)}</h1><p className="mt-2 text-sm text-muted">A simple record of what you ate, as you remember it.</p></div>
          <div className="flex items-center gap-1 self-start rounded-full border border-stone-200 bg-white p-1 sm:self-auto">
            <button onClick={() => setSelectedDate((date) => shiftDate(date, -1))} aria-label="Previous day" className="rounded-full p-2.5 text-muted hover:bg-stone-100 hover:text-ink"><ArrowLeft size={18} /></button>
            <input aria-label="Selected date" type="date" value={selectedDate} onChange={(event) => { if (event.target.value) setSelectedDate(event.target.value) }} className="w-[132px] bg-transparent px-1 text-sm text-ink outline-none" />
            <button onClick={() => setSelectedDate((date) => shiftDate(date, 1))} aria-label="Next day" className="rounded-full p-2.5 text-muted hover:bg-stone-100 hover:text-ink"><ArrowRight size={18} /></button>
          </div>
        </section>

        {!loading && !listError && intakes.length > 0 && <section aria-label="Daily summary" className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-stone-200/80 bg-white px-5 py-4"><p className="text-xs font-medium uppercase tracking-wide text-muted">Calories</p><p className="mt-1 text-2xl font-semibold tracking-tight text-ink">{formatTotal(calories, 'kcal')}</p></div>
          <div className="rounded-2xl border border-stone-200/80 bg-white px-5 py-4"><p className="text-xs font-medium uppercase tracking-wide text-muted">Protein</p><p className="mt-1 text-2xl font-semibold tracking-tight text-ink">{formatTotal(protein, 'g')}</p></div>
          <div className="rounded-2xl border border-stone-200/80 bg-white px-5 py-4"><p className="text-xs font-medium uppercase tracking-wide text-muted">Logged meals</p><p className="mt-1 text-2xl font-semibold tracking-tight text-ink">{intakes.length}</p></div>
        </section>}

        <section className="mt-6 rounded-3xl border border-stone-200/80 bg-white px-4 sm:px-7" aria-label="Intake entries">
          <div className="flex items-center justify-between gap-3 border-b border-stone-200/80 py-4">
            <h2 className="text-sm font-semibold text-ink sm:text-base">Food entries <span className="ml-1 font-normal text-muted">{!loading && !listError ? `(${intakes.length})` : ''}</span></h2>
            <button onClick={() => { setSaveError(null); setModalOpen(true) }} className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#456950]"><Plus size={17} strokeWidth={2.5} /> Add intake</button>
          </div>
          <IntakeList intakes={intakes} loading={loading} error={listError} onRetry={() => void load()}
            onEdit={(intake) => { setEditError(null); setEditingIntake(intake) }}
            onDelete={(intake) => { setDeleteError(null); setDeletingIntake(intake) }} />
        </section>
        <footer className="mt-5 text-center text-xs text-muted">Your entries are private to your account.</footer>
      </div>

      {modalOpen && <AddIntakeModal onClose={() => setModalOpen(false)} onEstimate={estimateIntake} onSave={saveIntake} saving={saving} error={saveError} />}
      {editingIntake && <EditIntakeModal intake={editingIntake} onClose={() => setEditingIntake(null)} onSave={saveEdit} saving={editSaving} error={editError} />}
      {deletingIntake && <div className="fixed inset-0 z-30 flex items-end justify-center bg-ink/35 p-0 backdrop-blur-[2px] sm:items-center sm:p-5">
        <section role="alertdialog" aria-modal="true" aria-labelledby="delete-intake-title" className="w-full rounded-t-3xl bg-white p-6 shadow-soft sm:max-w-md sm:rounded-3xl sm:p-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-700"><Trash2 size={19} /></div>
          <h2 id="delete-intake-title" className="mt-4 text-xl font-semibold text-ink">Delete this intake?</h2>
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">{deletingIntake.user_log || 'This food entry'} will be permanently removed.</p>
          {deleteError && <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{deleteError}</p>}
          <div className="mt-6 flex justify-end gap-2">
            <button onClick={() => setDeletingIntake(null)} disabled={deleteSaving} className="rounded-full px-5 py-3 text-sm font-medium text-muted hover:bg-stone-100 disabled:opacity-50">Cancel</button>
            <button onClick={() => void confirmDelete()} disabled={deleteSaving} className="rounded-full bg-rose-700 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-60">{deleteSaving ? 'Deleting…' : 'Delete intake'}</button>
          </div>
        </section>
      </div>}
    </main>
  )
}
