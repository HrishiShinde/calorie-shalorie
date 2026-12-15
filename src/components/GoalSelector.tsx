import { Scale, TrendingDown, TrendingUp } from 'lucide-react'
import type { NutritionGoal } from '../types/nutrition'

const goals: { value: NutritionGoal; label: string; description: string; Icon: typeof Scale }[] = [
  { value: 'lose', label: 'Lose', description: 'Create a steady calorie deficit.', Icon: TrendingDown },
  { value: 'maintain', label: 'Maintain', description: 'Stay around your current weight.', Icon: Scale },
  { value: 'gain', label: 'Gain', description: 'Support gradual weight gain.', Icon: TrendingUp },
]

export default function GoalSelector({ value, onChange }: {
  value: NutritionGoal | ''
  onChange: (value: NutritionGoal) => void
}) {
  return <fieldset>
    <legend className="text-sm font-semibold text-ink">What is your goal?</legend>
    <div role="radiogroup" aria-label="Goal" className="mt-2 grid grid-cols-1 gap-2 min-[400px]:grid-cols-3">
      {goals.map(({ value: goal, label, description, Icon }) => {
        const selected = value === goal
        return <button key={goal} type="button" role="radio" aria-checked={selected} onClick={() => onChange(goal)} className={`group flex min-h-[6.5rem] items-start gap-3 rounded-2xl border p-3 text-left transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${selected ? 'border-sage bg-sage/15 shadow-sm' : 'border-line bg-paper hover:border-sage/60 hover:bg-sage/5'}`}>
          <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${selected ? 'bg-sage text-white' : 'bg-elevated text-muted group-hover:text-sage'}`}><Icon size={18} strokeWidth={1.8} /></span>
          <span className="min-w-0"><span className="block text-sm font-semibold text-ink">{label}</span><span className="mt-1 block text-xs leading-5 text-muted">{description}</span></span>
        </button>
      })}
    </div>
  </fieldset>
}
