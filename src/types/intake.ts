export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export type MacroValues = Record<string, number>

export type NutrientValue = number | string | null

export type DailyNutritionTotals = {
  calories: NutrientValue
  protein: NutrientValue
  carbs: NutrientValue
  fat: NutrientValue
  fiber: NutrientValue
}

export type DailyNutritionTargets = {
  calories_target?: NutrientValue
  protein_target?: NutrientValue
  carbs_target?: NutrientValue
  fat_target?: NutrientValue
  fiber_target?: NutrientValue
} | null

export type DailyNutrition = {
  totals: DailyNutritionTotals
  targets: DailyNutritionTargets
  targets_configured: boolean
}

export type NutritionSummaryDay = {
  date: string
  logged: boolean
  calories: NutrientValue
  protein: NutrientValue
  carbs: NutrientValue
  fat: NutrientValue
  fiber: NutrientValue
}

export type NutritionSummary = {
  start_date: string
  end_date: string
  logged_days: number
  range_days: number
  total_calories: NutrientValue
  total_protein: NutrientValue
  total_carbs: NutrientValue
  total_fat: NutrientValue
  total_fiber: NutrientValue
  average_daily_calories: NutrientValue
  average_daily_protein: NutrientValue
  average_daily_carbs: NutrientValue
  average_daily_fat: NutrientValue
  average_daily_fiber: NutrientValue
  daily_breakdown: NutritionSummaryDay[]
}

export type IntakeItemInput = {
  food: string
  quantity: number | null
  unit: string | null
  calorie: number
  protein: number
  carbs?: number | null
  fat?: number | null
  fiber?: number | null
  other_macros: MacroValues | null
}

export type IntakeItem = {
  id: number
  food: string | null
  quantity: number | null
  unit: string | null
  calorie: number
  protein: number
  carbs: number | null
  fat: number | null
  fiber: number | null
  other_macros: MacroValues | null
  created_at: string
}

export type Intake = {
  id: number
  created_at: string
  logged_at: string
  meal_type: MealType | null
  user_log: string | null
  llm_response: unknown
  total_calories: number | null
  total_protein: number | null
  items: IntakeItem[]
  daily_nutrition?: DailyNutrition | null
}

export type EstimateResponse = {
  user_log: string
  items: IntakeItemInput[]
  total_calories: number
  total_protein: number
  estimation_notes: string
}

export type NewIntake = {
  meal_type: MealType
  user_log: string
  logged_at: string
  llm_response: EstimateResponse
  items: IntakeItemInput[]
}
