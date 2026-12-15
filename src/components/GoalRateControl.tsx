export default function GoalRateControl({ value, onChange, idPrefix }: {
  value: string
  onChange: (value: string) => void
  idPrefix: string
}) {
  const numericValue = Number(value)
  const sliderValue = value.trim() && Number.isFinite(numericValue)
    ? Math.min(0.5, Math.max(0.1, numericValue))
    : 0.1

  return <section aria-labelledby={`${idPrefix}-rate-heading`} className="rounded-2xl border border-line bg-paper p-4 sm:p-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h3 id={`${idPrefix}-rate-heading`} className="text-sm font-semibold text-ink">Weekly rate <span className="font-normal text-muted">(optional)</span></h3>
        <p className="mt-1 text-xs leading-5 text-muted">Leave blank to use 0.50 kg/week. Choose 0.10–0.50 with the slider or enter a precise value.</p>
      </div>
      <label htmlFor={`${idPrefix}-rate-number`} className="flex items-center gap-2 text-xs font-medium text-muted">
        <span>kg/week</span>
        <input id={`${idPrefix}-rate-number`} type="number" min="0.01" max="0.5" step="0.01" inputMode="decimal" value={value} onChange={(event) => onChange(event.target.value)} placeholder="0.50" className="w-24 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-semibold tabular-nums text-ink outline-none transition focus:border-sage focus:ring-2 focus:ring-sage/20" />
      </label>
    </div>
    <div className="mt-3 flex items-center gap-3">
      <span className="text-xs tabular-nums text-muted">0.10</span>
      <input aria-label="Goal rate slider, kilograms per week" aria-valuetext={value.trim() ? `${numericValue.toFixed(2)} kilograms per week` : 'No custom rate selected; calculation uses 0.50 kilograms per week'} data-empty={!value.trim()} type="range" min="0.1" max="0.5" step="0.01" value={sliderValue} onChange={(event) => onChange(event.target.value)} className="goal-rate-slider h-2 min-w-0 flex-1 cursor-pointer" />
      <span className="text-xs tabular-nums text-muted">0.50</span>
    </div>
    <p className="mt-2 text-[11px] leading-4 text-muted" aria-live="polite">{value.trim() ? `${numericValue < 0.1 ? 'The slider starts at 0.10; ' : ''}Selected rate: ${numericValue.toFixed(2)} kg/week.` : 'No custom rate selected; the request will use 0.50 kg/week.'}</p>
  </section>
}
