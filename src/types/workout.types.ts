import type { Exercise } from './exercise.types'

export type WorkoutStatus = 'in_progress' | 'completed' | 'cancelled'

export interface WorkoutSet {
  id: string
  workout_id: string
  exercise_id: string
  set_number: number
  weight: number
  reps: number
  completed: boolean
  exercises: Exercise
}

export interface Workout {
  id: string
  user_id: string
  name: string
  routine_id?: string | null
  status: WorkoutStatus
  start_time: string
  end_time?: string | null
  workout_sets?: WorkoutSet[]
}

export interface WorkoutSession extends Workout {
  // Extended properties for active workout sessions
}

export interface WorkoutSummary {
  totalVolume: number
  totalSets: number
  totalExercises: number
  duration: number
}

export interface WorkoutSessionProps {
  workout: Workout
}
