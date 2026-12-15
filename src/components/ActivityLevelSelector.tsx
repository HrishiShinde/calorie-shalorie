import { Check } from 'lucide-react'
import { activityLevelDescriptions, activityLevelOptions } from '../services/nutritionService'
import type { ActivityLevel } from '../types/nutrition'

export default function ActivityLevelSelector({ value, onChange }: {
  value: ActivityLevel | ''
  onChange: (value: ActivityLevel) => void
}) {
  return <fieldset>
    <legend className="text-sm font-semibold text-ink">Choose your usual activity level</legend>
    <div role="radiogroup" aria-label="Activity level" className="mt-2 grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
      {activityLevelOptions.map(({ value: level, label }) => {
        const selected = value === level
        return <button key={level} type="button" role="radio" aria-checked={selected} onClick={() => onChange(level)} className={`relative flex min-h-[6.25rem] items-start gap-2.5 rounded-2xl border p-3 text-left transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${selected ? 'border-sage bg-sage/15 shadow-sm' : 'border-line bg-paper hover:border-sage/60 hover:bg-sage/5'}`}>
          <span className={`mt-0.5 h-3 w-3 shrink-0 rounded-full border ${selected ? 'border-sage bg-sage ring-2 ring-sage/20' : 'border-muted/50 bg-surface'}`} />
          <span className="min-w-0 pr-3"><span className="block text-sm font-semibold text-ink">{label}</span><span className="mt-1 block text-[11px] leading-4 text-muted">{activityLevelDescriptions[level]}</span></span>
          {selected && <Check size={15} aria-hidden="true" className="absolute right-2 top-2 text-sage" />}
        </button>
      })}
    </div>
  </fieldset>
}
