export const DEFAULT_WORKOUT_NAME = 'Evening Workout'
export const DEFAULT_REPS = 10
export const DEFAULT_WEIGHT = 0
export const DEFAULT_SETS = 3

export const WORKOUT_STATUSES = {
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
} as const

export const SET_INCREMENT = {
  WEIGHT: 2.5,
  REPS: 1
} as const
