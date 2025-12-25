export interface FoodAnalysisResult {
  food_name: string
  calories: number
  protein: number
  carbs: number
  fat: number
  analysis: string
}

export interface NutritionLog {
  id: string
  user_id: string
  date: string
  food_name: string
  calories: number
  protein: number
  carbs: number
  fat: number
  created_at?: string
}

export interface NutritionSummary {
  totalCalories: number
  totalProtein: number
  totalCarbs: number
  totalFat: number
  mealCount: number
}
