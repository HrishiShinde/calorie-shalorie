import { traccRequest } from './traccAuthService'
import type { EstimateResponse, Intake, IntakeItemInput, MealType } from '../types/intake'

export async function fetchIntakesForDate(date: string): Promise<Intake[]> {
  const [year, month, day] = date.split('-').map(Number)
  const start = new Date(year, month - 1, day)
  const end = new Date(year, month - 1, day + 1)
  const from = start.toISOString().slice(0, 10)
  const to = new Date(end.getTime() - 1).toISOString().slice(0, 10)
  const query = from === to
    ? new URLSearchParams({ date: from })
    : new URLSearchParams({ from, to })
  const intakes = await traccRequest<Intake[]>(`/api/intakes/?${query.toString()}`)
  return intakes
    .filter((intake) => {
      const loggedAt = Date.parse(intake.logged_at)
      return loggedAt >= start.getTime() && loggedAt < end.getTime()
    })
    .sort((a, b) => Date.parse(a.logged_at) - Date.parse(b.logged_at))
}

export function estimateIntake(userLog: string): Promise<EstimateResponse> {
  return traccRequest<EstimateResponse>('/api/intakes/estimate/', {
    method: 'POST',
    body: JSON.stringify({ user_log: userLog }),
  })
}

export function createIntake(input: {
  mealType: MealType
  description: string
  loggedAt: string
  estimate: EstimateResponse
  items: IntakeItemInput[]
}): Promise<Intake> {
  return traccRequest<Intake>('/api/intakes/', {
    method: 'POST',
    body: JSON.stringify({
      meal_type: input.mealType,
      logged_at: input.loggedAt,
      user_log: input.description.trim(),
      llm_response: input.estimate,
      items: input.items,
    }),
  })
}

export function updateIntake(id: number, patch: {
  meal_type?: MealType
  logged_at?: string
  user_log?: string
  items?: IntakeItemInput[]
}): Promise<Intake> {
  return traccRequest<Intake>(`/api/intakes/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  })
}

export function deleteIntake(id: number): Promise<null> {
  return traccRequest<null>(`/api/intakes/${id}/`, { method: 'DELETE' })
}
