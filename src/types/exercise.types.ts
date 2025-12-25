export interface Exercise {
  id: string
  name: string
  muscle_group: string
  description?: string
  created_at?: string
}

export interface ExerciseHistory {
  date: string
  sets: number
  maxWeight: number
  totalReps: number
}

export interface ExerciseFilter {
  muscleGroup?: string
  searchQuery?: string
  limit?: number
}
