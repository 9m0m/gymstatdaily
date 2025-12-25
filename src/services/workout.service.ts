import { BaseService } from './base.service'
import type { Workout, WorkoutSet, WorkoutStatus } from '@/types'
import { DEFAULT_WORKOUT_NAME, WORKOUT_STATUSES, ERROR_MESSAGES } from '@/constants'

export class WorkoutService extends BaseService {
  /**
   * Start a new workout session
   */
  async startWorkout(name?: string, routineId?: string | null): Promise<Workout> {
    try {
      const user = await this.getCurrentUser()
      this.logOperation('startWorkout', { name, routineId })

      const { data, error } = await this.supabase
        .from('workouts')
        .insert({
          user_id: user.id,
          name: name || DEFAULT_WORKOUT_NAME,
          routine_id: routineId || null,
          status: WORKOUT_STATUSES.IN_PROGRESS as WorkoutStatus,
          start_time: new Date().toISOString(),
        })
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      this.handleError(error, ERROR_MESSAGES.WORKOUT_CREATE_FAILED)
    }
  }

  /**
   * Finish an active workout
   */
  async finishWorkout(workoutId: string): Promise<void> {
    try {
      this.logOperation('finishWorkout', { workoutId })

      const { error } = await this.supabase
        .from('workouts')
        .update({
          status: WORKOUT_STATUSES.COMPLETED as WorkoutStatus,
          end_time: new Date().toISOString()
        })
        .eq('id', workoutId)

      if (error) throw error
    } catch (error) {
      this.handleError(error, ERROR_MESSAGES.WORKOUT_FINISH_FAILED)
    }
  }

  /**
   * Get workout by ID with all related data
   */
  async getWorkoutById(workoutId: string): Promise<Workout | null> {
    try {
      this.logOperation('getWorkoutById', { workoutId })

      const { data, error } = await this.supabase
        .from('workouts')
        .select('*, workout_sets(*, exercises(*))')
        .eq('id', workoutId)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Get workout error:', error)
      return null
    }
  }

  /**
   * Get user's workout history
   */
  async getUserWorkouts(limit: number = 30): Promise<Workout[]> {
    try {
      const user = await this.getCurrentUser()
      this.logOperation('getUserWorkouts', { limit })

      const { data, error } = await this.supabase
        .from('workouts')
        .select('*, workout_sets(*, exercises(*))')
        .eq('user_id', user.id)
        .order('start_time', { ascending: false })
        .limit(limit)

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Get user workouts error:', error)
      return []
    }
  }

  /**
   * Add a new set to workout
   */
  async addSet(
    workoutId: string,
    exerciseId: string,
    setNumber: number,
    weight: number,
    reps: number
  ): Promise<WorkoutSet> {
    try {
      this.logOperation('addSet', { workoutId, exerciseId, setNumber })

      const { data, error } = await this.supabase
        .from('workout_sets')
        .insert({
          workout_id: workoutId,
          exercise_id: exerciseId,
          set_number: setNumber,
          weight,
          reps,
          completed: false
        })
        .select('*, exercises(*)')
        .single()

      if (error) throw error
      return data
    } catch (error) {
      this.handleError(error, ERROR_MESSAGES.SET_CREATE_FAILED)
    }
  }

  /**
   * Update an existing set
   */
  async updateSet(
    setId: string,
    updates: Partial<Pick<WorkoutSet, 'weight' | 'reps' | 'completed'>>
  ): Promise<void> {
    try {
      this.logOperation('updateSet', { setId, updates })

      const { error } = await this.supabase
        .from('workout_sets')
        .update(updates)
        .eq('id', setId)

      if (error) throw error
    } catch (error) {
      this.handleError(error, ERROR_MESSAGES.SET_UPDATE_FAILED)
    }
  }

  /**
   * Delete a set from workout
   */
  async deleteSet(setId: string): Promise<void> {
    try {
      this.logOperation('deleteSet', { setId })

      const { error } = await this.supabase
        .from('workout_sets')
        .delete()
        .eq('id', setId)

      if (error) throw error
    } catch (error) {
      this.handleError(error, ERROR_MESSAGES.SET_DELETE_FAILED)
    }
  }

  /**
   * Add exercise to workout (creates first set)
   */
  async addExerciseToWorkout(workoutId: string, exerciseId: string): Promise<WorkoutSet> {
    return this.addSet(workoutId, exerciseId, 1, 0, 0)
  }
}

// Export singleton instance
export const workoutService = new WorkoutService()
