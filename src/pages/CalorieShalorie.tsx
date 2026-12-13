import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Flame, Leaf, LogOut, Plus, Trash2, Utensils, Wheat } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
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

function SummaryItem({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: string; tone: string }) {
  return (
    <div className="flex items-center gap-3 px-5 py-4 sm:flex-1 sm:px-6 sm:py-5">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface ${tone}`}><Icon size={18} strokeWidth={1.8} /></div>
      <div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{label}</p><p className="mt-0.5 truncate font-sans text-lg font-semibold tabular-nums text-ink">{value}</p></div>
    </div>
  )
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
    <main className="min-h-screen bg-paper px-4 pb-12 pt-5 text-ink sm:px-6 sm:pt-7 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between border-b border-line/80 pb-4">
          <a href="/" className="flex min-w-0 items-center gap-3" aria-label="Calorie Shalorie home">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage/20 text-sage"><Leaf size={19} strokeWidth={1.8} /></span>
            <span className="min-w-0"><span className="block truncate font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">Calorie Shalorie</span><span className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-muted sm:block">A personal food journal</span></span>
          </a>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
            <div className="hidden items-center gap-2 border-l border-line pl-3 sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage/20 font-sans text-xs font-semibold uppercase text-ink">{user.username.slice(0, 1)}</span>
              <span className="max-w-36 truncate text-sm font-medium text-ink">{user.username}</span>
            </div>
            <button onClick={onSignOut} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-elevated hover:text-ink" aria-label="Sign out" title="Sign out"><LogOut size={17} /><span className="hidden sm:inline">Sign out</span></button>
          </div>
        </header>

        <section className="mt-8 flex flex-col justify-between gap-5 sm:mt-11 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">A day in your food journal</p>
            <h1 className="mt-2 font-display text-3xl font-medium leading-tight tracking-tight text-ink sm:text-[2.7rem]">{dateTitle(selectedDate)}</h1>
            <p className="mt-2 text-sm text-muted">A small record of what nourished you.</p>
          </div>
          <div className="flex w-fit items-center gap-1 self-start rounded-full border border-line bg-surface p-1 shadow-card sm:self-auto">
            <button onClick={() => setSelectedDate((date) => shiftDate(date, -1))} aria-label="Previous day" className="rounded-full p-2.5 text-muted transition-colors hover:bg-elevated hover:text-ink"><ArrowLeft size={18} /></button>
            <input aria-label="Selected date" type="date" value={selectedDate} onChange={(event) => { if (event.target.value) setSelectedDate(event.target.value) }} className="w-[132px] bg-transparent px-1 font-sans text-sm text-ink outline-none" />
            <button onClick={() => setSelectedDate((date) => shiftDate(date, 1))} aria-label="Next day" className="rounded-full p-2.5 text-muted transition-colors hover:bg-elevated hover:text-ink"><ArrowRight size={18} /></button>
          </div>
        </section>

        {!loading && !listError && intakes.length > 0 && <section aria-label="Daily summary" className="mt-7 overflow-hidden rounded-[1.7rem] border border-line bg-elevated/80 sm:mt-8">
          <div className="divide-y divide-line sm:flex sm:divide-x sm:divide-y-0">
            <SummaryItem icon={Flame} label="Energy" value={formatTotal(calories, 'kcal')} tone="text-accent" />
            <SummaryItem icon={Wheat} label="Protein" value={formatTotal(protein, 'g')} tone="text-sage" />
            <SummaryItem icon={Utensils} label="Meals logged" value={String(intakes.length)} tone="text-honey" />
          </div>
        </section>}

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

      {modalOpen && <AddIntakeModal onClose={() => setModalOpen(false)} onEstimate={estimateIntake} onSave={saveIntake} saving={saving} error={saveError} />}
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
