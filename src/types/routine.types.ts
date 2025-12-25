import type { Exercise } from './exercise.types'

export interface RoutineExercise {
  id: string
  routine_id: string
  exercise_id: string
  order_index: number
  sets: number
  reps: number
  exercise?: Exercise
}

export interface Routine {
  id: string
  user_id: string
  name: string
  notes?: string | null
  created_at: string
  routine_exercises?: RoutineExercise[]
}

export interface CreateRoutineInput {
  name: string
  notes?: string
  exercises: Array<{
    id: string
    sets?: number
    reps?: number
  }>
}
