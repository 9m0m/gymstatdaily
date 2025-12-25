import { BaseService } from './base.service'
import type { Routine, RoutineExercise, CreateRoutineInput } from '@/types'
import { ERROR_MESSAGES, DEFAULT_SETS, DEFAULT_REPS } from '@/constants'

export class RoutineService extends BaseService {
  /**
   * Create a new routine with exercises
   */
  async createRoutine(input: CreateRoutineInput): Promise<Routine> {
    try {
      const user = await this.getCurrentUser()
      this.logOperation('createRoutine', { name: input.name })

      // 1. Create routine
      const { data: routine, error: routineError } = await this.supabase
        .from('routines')
        .insert({
          user_id: user.id,
          name: input.name,
          notes: input.notes || null
        })
        .select()
        .single()

      if (routineError) throw routineError

      // 2. Add exercises to routine
      if (input.exercises.length > 0) {
        const routineExercises = input.exercises.map((ex, index) => ({
          routine_id: routine.id,
          exercise_id: ex.id,
          order_index: index,
          sets: ex.sets || DEFAULT_SETS,
          reps: ex.reps || DEFAULT_REPS
        }))

        const { error: exercisesError } = await this.supabase
          .from('routine_exercises')
          .insert(routineExercises)

        if (exercisesError) {
          // Rollback: delete the routine if exercise insertion fails
          await this.supabase.from('routines').delete().eq('id', routine.id)
          throw exercisesError
        }
      }

      return routine
    } catch (error) {
      this.handleError(error, ERROR_MESSAGES.ROUTINE_CREATE_FAILED)
    }
  }

  /**
   * Get routine by ID with exercises
   */
  async getRoutineById(routineId: string): Promise<Routine | null> {
    try {
      this.logOperation('getRoutineById', { routineId })

      const { data, error } = await this.supabase
        .from('routines')
        .select('*, routine_exercises(*, exercise:exercises(*))')
        .eq('id', routineId)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Get routine error:', error)
      return null
    }
  }

  /**
   * Get all user routines
   */
  async getUserRoutines(): Promise<Routine[]> {
    try {
      const user = await this.getCurrentUser()
      this.logOperation('getUserRoutines')

      const { data, error } = await this.supabase
        .from('routines')
        .select('*, routine_exercises(*, exercise:exercises(*))')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Get user routines error:', error)
      return []
    }
  }

  /**
   * Delete a routine
   */
  async deleteRoutine(routineId: string): Promise<void> {
    try {
      this.logOperation('deleteRoutine', { routineId })

      const { error } = await this.supabase
        .from('routines')
        .delete()
        .eq('id', routineId)

      if (error) throw error
    } catch (error) {
      this.handleError(error, 'delete routine')
    }
  }
}

// Export singleton instance
export const routineService = new RoutineService()
