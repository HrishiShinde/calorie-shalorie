import { traccRequest } from './traccAuthService'
import type {
  ActiveTargetUpdate,
  ActivityLevel,
  CalculatorRequest,
  NutritionProfile,
  NutritionProfileResponse,
  PersonalCalculationResponse,
  PersonalCalculatorResponse,
  StandaloneCalculatorRequest,
  CalculationResult,
} from '../types/nutrition'

export function fetchPersonalCalculatorData(): Promise<PersonalCalculatorResponse> {
  return traccRequest<PersonalCalculatorResponse>('/api/intakes/calculator/')
}

export function calculatePersonalNutrition(input: CalculatorRequest): Promise<PersonalCalculationResponse> {
  return traccRequest<PersonalCalculationResponse>('/api/intakes/calculator/', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function calculateStandaloneNutrition(input: StandaloneCalculatorRequest): Promise<CalculationResult> {
  return traccRequest<CalculationResult>('/api/intakes/calculator/standalone/', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function fetchNutritionProfile(): Promise<NutritionProfileResponse> {
  return traccRequest<NutritionProfileResponse>('/api/intakes/profile/')
}

export function updateActiveTargets(input: ActiveTargetUpdate): Promise<NutritionProfile> {
  return traccRequest<NutritionProfile>('/api/intakes/profile/', {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

export function applyRecommendedTargets(): Promise<NutritionProfile> {
  return traccRequest<NutritionProfile>('/api/intakes/profile/apply-recommended/', {
    method: 'POST',
    body: JSON.stringify({}),
  })
}

export const activityLevelOptions: { value: ActivityLevel; label: string }[] = [
  { value: 'sedentary', label: 'Sedentary' },
  { value: 'light', label: 'Light' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'very_active', label: 'Active' },
  { value: 'extra_active', label: 'Very active' },
]

export const activityLevelDescriptions: Record<ActivityLevel, string> = {
  sedentary: 'Little or no exercise; mostly sitting.',
  light: 'Light exercise or sports 1–3 days per week.',
  moderate: 'Moderate exercise or sports 3–5 days per week.',
  very_active: 'Hard exercise or sports 6–7 days per week.',
  extra_active: 'Very hard exercise, physical training or physically demanding work.',
}
