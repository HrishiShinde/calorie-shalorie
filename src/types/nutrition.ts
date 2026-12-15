export type ApiNumber = number | string

export type NutritionGoal = 'lose' | 'maintain' | 'gain'
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very_active' | 'extra_active'

export type PersonalCalculatorData = {
  age: number | null
  sex: 'M' | 'F' | null
  height_cm: ApiNumber | null
  weight_kg: ApiNumber | null
  activity_level: ActivityLevel | null
  weight_date: string | null
}

export type PersonalCalculatorResponse = {
  available_data: PersonalCalculatorData
  missing: string[]
  activity_levels: ActivityLevel[]
}

export type NutritionProfile = {
  id: number
  calories_target: ApiNumber | null
  protein_target: ApiNumber | null
  carbs_target: ApiNumber | null
  fat_target: ApiNumber | null
  fiber_target: ApiNumber | null
  recommended_calories: ApiNumber | null
  recommended_protein: ApiNumber | null
  recommended_carbs: ApiNumber | null
  recommended_fat: ApiNumber | null
  recommended_fiber: ApiNumber | null
  goal: NutritionGoal | null
  goal_rate: ApiNumber | null
  calculation_method: string | null
  calculated_at: string | null
  created_at: string
  updated_at: string
  targets_configured: boolean
}

export type NutritionProfileResponse = {
  configured: boolean
  profile: NutritionProfile | null
}

export type ActiveTargetKey = 'calories_target' | 'protein_target' | 'carbs_target' | 'fat_target' | 'fiber_target'
export type ActiveTargetUpdate = Partial<Record<ActiveTargetKey, number>>

export type CalculatorRequest = {
  goal: NutritionGoal
  activity_level: ActivityLevel
  goal_rate?: number
}

export type StandaloneCalculatorRequest = CalculatorRequest & {
  age: number
  sex: 'M' | 'F'
  height_cm: number
  weight_kg: number
}

export type CalculationAssumptions = {
  activity_multipliers: Record<ActivityLevel, string>
  goal_adjustment_kcal_per_day: string
  macro_method: string
}

export type CalculationResult = {
  bmr: ApiNumber
  tdee: ApiNumber
  maintenance_calories: ApiNumber
  goal_calories: ApiNumber
  protein: ApiNumber
  carbs: ApiNumber
  fat: ApiNumber
  fiber: ApiNumber
  calculation_method: string
  assumptions: CalculationAssumptions
}

export type PersonalCalculationResponse = CalculationResult & {
  source_data: PersonalCalculatorData
  active_targets_changed: false
  profile: NutritionProfile
}

