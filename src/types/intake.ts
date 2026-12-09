export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export type MacroValues = Record<string, number>

export type IntakeItemInput = {
  food: string
  quantity: number | null
  unit: string | null
  calorie: number
  protein: number
  other_macros: MacroValues | null
}

export type IntakeItem = {
  id: number
  food: string | null
  quantity: number | null
  unit: string | null
  calorie: number
  protein: number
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
