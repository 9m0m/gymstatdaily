import { BaseService } from './base.service'
import type { Exercise } from '@/types'
import { ERROR_MESSAGES } from '@/constants'

export class ExerciseService extends BaseService {
  /**
   * Search exercises by name
   */
  async searchExercises(query: string, limit: number = 20): Promise<Exercise[]> {
    try {
      this.logOperation('searchExercises', { query, limit })

      const { data, error } = await this.supabase
        .from('exercises')
        .select('*')
        .ilike('name', `%${query}%`)
        .limit(limit)

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Search exercises error:', error)
      return []
    }
  }

  /**
   * Get exercise by ID
   */
  async getExerciseById(id: string): Promise<Exercise | null> {
    try {
      this.logOperation('getExerciseById', { id })

      const { data, error } = await this.supabase
        .from('exercises')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Get exercise error:', error)
      return null
    }
  }

  /**
   * Get exercises by muscle group
   */
  async getExercisesByMuscleGroup(muscleGroup: string): Promise<Exercise[]> {
    try {
      this.logOperation('getExercisesByMuscleGroup', { muscleGroup })

      const { data, error } = await this.supabase
        .from('exercises')
        .select('*')
        .eq('muscle_group', muscleGroup)
        .order('name')

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Get exercises by muscle group error:', error)
      return []
    }
  }

  /**
   * Get all exercises
   */
  async getAllExercises(): Promise<Exercise[]> {
    try {
      this.logOperation('getAllExercises')

      const { data, error } = await this.supabase
        .from('exercises')
        .select('*')
        .order('name')

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Get all exercises error:', error)
      return []
    }
  }
}

// Export singleton instance
export const exerciseService = new ExerciseService()
