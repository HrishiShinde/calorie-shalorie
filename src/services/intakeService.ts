import { traccRequest } from './traccAuthService'
import type { EstimateResponse, Intake, IntakeItemInput, MealType, NutritionSummary } from '../types/intake'

export function fetchNutritionSummary(startDate?: string, endDate?: string): Promise<NutritionSummary> {
  if ((startDate && !endDate) || (!startDate && endDate)) {
    throw new Error('Choose both a start date and an end date.')
  }
  const query = startDate && endDate
    ? `?${new URLSearchParams({ start_date: startDate, end_date: endDate }).toString()}`
    : ''
  return traccRequest<NutritionSummary>(`/api/intakes/summary/${query}`)
}

export async function fetchIntakesForDate(date: string): Promise<Intake[]> {
  // The date-filtered endpoint attaches the authoritative daily nutrition
  // aggregate to each returned intake. Range filters do not include it.
  const query = new URLSearchParams({ date })
  const intakes = await traccRequest<Intake[]>(`/api/intakes/?${query.toString()}`)
  return intakes.sort((a, b) => Date.parse(a.logged_at) - Date.parse(b.logged_at))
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
