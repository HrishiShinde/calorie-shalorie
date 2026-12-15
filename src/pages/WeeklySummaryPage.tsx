import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, RefreshCw } from 'lucide-react'
import PageHeading from '../components/PageHeading'
import DailySummaryBreakdown from '../components/DailySummaryBreakdown'
import { fetchNutritionSummary } from '../services/intakeService'
import type { NutritionSummary, NutrientValue } from '../types/intake'

type SelectedRange = { kind: 'current' } | { kind: 'custom'; startDate: string; endDate: string }

const metrics = [
  { key: 'calories', label: 'Calories', unit: 'kcal', total: 'total_calories', average: 'average_daily_calories' },
  { key: 'protein', label: 'Protein', unit: 'g', total: 'total_protein', average: 'average_daily_protein' },
  { key: 'carbs', label: 'Carbohydrates', unit: 'g', total: 'total_carbs', average: 'average_daily_carbs' },
  { key: 'fat', label: 'Fat', unit: 'g', total: 'total_fat', average: 'average_daily_fat' },
  { key: 'fiber', label: 'Fibre', unit: 'g', total: 'total_fiber', average: 'average_daily_fiber' },
] as const

function dateToNumber(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date.getTime()
}

function shiftDate(value: string, days: number) {
  const time = dateToNumber(value)
  if (time == null) return value
  return new Date(time + days * 86_400_000).toISOString().slice(0, 10)
}

function formatDate(value: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`))
}

function formatRange(start: string, end: string) {
  if (start.slice(0, 7) === end.slice(0, 7)) {
    return `${formatDate(start, { month: 'short', day: 'numeric' })} – ${formatDate(end, { month: 'short', day: 'numeric', year: 'numeric' })}`
  }
  return `${formatDate(start, { month: 'short', day: 'numeric', year: 'numeric' })} – ${formatDate(end, { month: 'short', day: 'numeric', year: 'numeric' })}`
}

function displayValue(value: NutrientValue, loggedDays: number) {
  if (value == null || value === '') return loggedDays === 0 ? '—' : 'Unavailable'
  const parsed = Number(value)
  return Number.isFinite(parsed) ? new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(parsed) : 'Unavailable'
}

function knownDayCount(summary: NutritionSummary, key: 'calories' | 'protein' | 'carbs' | 'fat' | 'fiber') {
  return summary.daily_breakdown.filter((day) => day.logged && day[key] != null && Number.isFinite(Number(day[key]))).length
}

function NutritionOverview({ summary }: { summary: NutritionSummary }) {
  const primaryMetrics = metrics.slice(0, 2)
  const secondaryMetrics = metrics.slice(2)
  const hasIncompleteValues = metrics.some(({ key }) => knownDayCount(summary, key) < summary.logged_days)
  const coverage = summary.range_days > 0 ? Math.min(100, (summary.logged_days / summary.range_days) * 100) : 0

  return <section className="mt-7" aria-label="Nutrition overview">
    <div className="grid gap-3 sm:grid-cols-2">
      {primaryMetrics.map(({ key, label, unit, total, average }) => {
        const known = knownDayCount(summary, key)
        return <article key={key} className={`rounded-[1.6rem] border bg-surface p-5 shadow-card sm:p-6 ${key === 'calories' ? 'border-accent/25' : 'border-sage/30'}`}>
          <div className="flex items-center justify-between gap-3"><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{label} · total</p><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${key === 'calories' ? 'bg-accent/10 text-accent' : 'bg-sage/15 text-sage'}`}>{known}/{summary.logged_days} days known</span></div>
          <p className={`mt-2 font-sans text-3xl font-semibold tabular-nums ${key === 'calories' ? 'text-accent' : 'text-sage'}`}>{displayValue(summary[total], summary.logged_days)} <span className="text-sm font-medium">{unit}</span></p>
          <div className="mt-4 flex items-baseline justify-between gap-2 border-t border-line pt-3"><p className="text-xs text-muted">Average per day with data</p><p className="font-sans text-sm font-semibold tabular-nums text-ink">{displayValue(summary[average], summary.logged_days)} <span className="text-xs font-medium text-muted">{unit}</span></p></div>
          {known < summary.logged_days && <p className="mt-2 text-[11px] leading-5 text-muted">Includes known values only; some logged days are incomplete.</p>}
        </article>
      })}
    </div>

    <div className="mt-3 grid gap-2 sm:grid-cols-3">
      {secondaryMetrics.map(({ key, label, unit, total, average }) => {
        const known = knownDayCount(summary, key)
        return <article key={key} className="rounded-2xl border border-line bg-elevated/70 px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
          <p className="mt-1 font-sans text-lg font-semibold tabular-nums text-ink">{displayValue(summary[total], summary.logged_days)} <span className="text-xs font-medium text-muted">{unit} total</span></p>
          <p className="mt-0.5 text-xs text-muted">{displayValue(summary[average], summary.logged_days)} {unit} avg / day with data</p>
          {known < summary.logged_days && <p className="mt-1 text-[10px] text-muted">Known values: {known}/{summary.logged_days} logged days</p>}
        </article>
      })}
    </div>

    <article className="mt-3 rounded-2xl border border-line bg-surface px-4 py-4 sm:flex sm:items-center sm:gap-5">
      <div className="flex shrink-0 items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-honey/20 text-ink"><CalendarDays size={18} /></span><div><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Logged-day coverage</p><p className="mt-0.5 text-sm font-semibold text-ink">{summary.logged_days} of {summary.range_days} days</p></div></div>
      <div className="mt-3 min-w-0 flex-1 sm:mt-0"><div className="h-2 overflow-hidden rounded-full bg-elevated" role="progressbar" aria-label="Logged-day coverage" aria-valuemin={0} aria-valuemax={summary.range_days} aria-valuenow={summary.logged_days}><div className="h-full rounded-full bg-sage transition-[width] duration-300" style={{ width: `${coverage}%` }} /></div><p className="mt-1.5 text-right text-[10px] tabular-nums text-muted">{coverage.toFixed(0)}% of selected range</p></div>
    </article>
    {hasIncompleteValues && <p className="mt-3 rounded-xl bg-honey/10 px-4 py-3 text-xs leading-5 text-muted">Some logged days have incomplete nutrient data. Totals and averages use values returned by Tracc; missing values are not counted as zero.</p>}
    {summary.logged_days === 0 && <p className="mt-3 rounded-xl bg-elevated px-4 py-3 text-sm leading-6 text-muted">No meals were logged in this period. Nutrient values are shown as unavailable rather than zero.</p>}
  </section>
}

export default function WeeklySummaryPage() {
  const [range, setRange] = useState<SelectedRange>({ kind: 'current' })
  const [summary, setSummary] = useState<NutritionSummary | null>(null)
  const [startDraft, setStartDraft] = useState('')
  const [endDraft, setEndDraft] = useState('')
  const [rangeError, setRangeError] = useState<string | null>(null)
  const [requestError, setRequestError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [retryCount, setRetryCount] = useState(0)
  const requestKey = range.kind === 'current' ? 'current' : `${range.startDate}|${range.endDate}`

  useEffect(() => {
    let current = true
    setLoading(true)
    setRequestError(null)
    setSummary(null)
    const request = range.kind === 'custom'
      ? fetchNutritionSummary(range.startDate, range.endDate)
      : fetchNutritionSummary()
    request.then((result) => {
      if (!current) return
      setSummary(result)
      setStartDraft(result.start_date)
      setEndDraft(result.end_date)
    }).catch((error: unknown) => {
      if (current) setRequestError(error instanceof Error ? error.message : 'Could not load this summary. Check your connection and try again.')
    }).finally(() => {
      if (current) setLoading(false)
    })
    return () => { current = false }
  }, [requestKey, retryCount])

  function applyCustomRange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setRangeError(null)
    const startTime = dateToNumber(startDraft)
    const endTime = dateToNumber(endDraft)
    if (startTime == null || endTime == null) {
      setRangeError('Choose valid start and end dates.')
      return
    }
    if (startTime > endTime) {
      setRangeError('The start date must be on or before the end date.')
      return
    }
    const days = Math.floor((endTime - startTime) / 86_400_000) + 1
    if (days > 366) {
      setRangeError('Choose a range of 366 days or fewer.')
      return
    }
    setRange({ kind: 'custom', startDate: startDraft, endDate: endDraft })
  }

  function moveWeek(offset: number) {
    if (!summary) return
    setRangeError(null)
    setRange({ kind: 'custom', startDate: shiftDate(summary.start_date, offset * 7), endDate: shiftDate(summary.end_date, offset * 7) })
  }

  function showCurrentWeek() {
    setRangeError(null)
    setRange({ kind: 'current' })
    setRetryCount((count) => count + 1)
  }

  return <main className="min-h-screen bg-paper px-4 pb-12 pt-5 text-ink sm:px-6 sm:pt-7 lg:px-8">
    <div className="mx-auto max-w-5xl">
      <PageHeading kicker="A view across your food journal" title="Weekly Summary" description="See your logged nutrition across the week or any date range." />

      <section className="mt-7 rounded-[1.6rem] border border-line bg-surface p-5 shadow-card sm:p-6" aria-label="Summary date range">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
          <div className="flex min-w-0 items-center justify-between gap-3 sm:justify-start sm:gap-4">
            <button type="button" onClick={() => moveWeek(-1)} disabled={loading || !summary} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-elevated hover:text-ink focus-visible:ring-2 focus-visible:ring-sage/50 disabled:opacity-35" aria-label="Previous week" title="Previous week"><ArrowLeft size={17} /></button>
            <div className="min-w-0 flex-1 text-center sm:min-w-[15rem] sm:flex-none"><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Selected period</p><p className="mt-1 truncate text-base font-semibold tabular-nums text-ink sm:text-lg">{summary ? formatRange(summary.start_date, summary.end_date) : loading ? 'Loading dates…' : 'Choose a range'}</p></div>
            <button type="button" onClick={() => moveWeek(1)} disabled={loading || !summary} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-elevated hover:text-ink focus-visible:ring-2 focus-visible:ring-sage/50 disabled:opacity-35" aria-label="Next week" title="Next week"><ArrowRight size={17} /></button>
          </div>
          <button type="button" onClick={showCurrentWeek} className="inline-flex self-end items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-sage transition-colors hover:bg-sage/10 focus-visible:ring-2 focus-visible:ring-sage/40 sm:self-auto"><CalendarDays size={15} /> Current week</button>
        </div>

        <div className="mt-5 border-t border-line pt-5">
          <div className="mb-3"><p className="text-sm font-semibold text-ink">Custom date range</p><p className="mt-0.5 text-xs text-muted">Choose any period up to 366 days.</p></div>
          <form onSubmit={applyCustomRange} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end sm:gap-4">
            <label className="text-xs font-medium text-muted">From<input aria-label="Custom range start date" type="date" required value={startDraft} onChange={(event) => setStartDraft(event.target.value)} className="mt-1.5 block w-full min-w-0 rounded-xl border border-line bg-paper px-3 py-2.5 text-sm font-normal text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15" /></label>
            <label className="text-xs font-medium text-muted">To<input aria-label="Custom range end date" type="date" required value={endDraft} onChange={(event) => setEndDraft(event.target.value)} className="mt-1.5 block w-full min-w-0 rounded-xl border border-line bg-paper px-3 py-2.5 text-sm font-normal text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15" /></label>
            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-sage/20 px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-sage/30 focus-visible:ring-2 focus-visible:ring-sage/50"><CalendarDays size={15} /> Apply range</button>
          </form>
        </div>
      </section>
      {rangeError && <p role="alert" className="mt-3 rounded-xl bg-danger-soft px-4 py-3 text-sm leading-5 text-danger">{rangeError}</p>}

      {loading && <div className="mt-7 rounded-2xl border border-line bg-surface px-5 py-8 text-center text-sm text-muted" role="status"><RefreshCw size={17} className="mx-auto mb-2 animate-spin text-sage" />Loading your nutrition summary…</div>}
      {requestError && !loading && <div className="mt-7 rounded-2xl border border-line bg-surface px-5 py-8 text-center"><p role="alert" className="text-sm text-danger">{requestError}</p><button type="button" onClick={() => setRetryCount((count) => count + 1)} className="mt-4 rounded-full border border-line px-4 py-2 text-sm font-medium text-muted transition-colors hover:bg-elevated">Try again</button></div>}
      {summary && !loading && <>
        <NutritionOverview summary={summary} />
        <DailySummaryBreakdown days={summary.daily_breakdown} />
      </>}
    </div>
  </main>
}
