import { BaseService } from './base.service'
import type { NutritionLog, NutritionSummary, FoodAnalysisResult } from '@/types'
import { ERROR_MESSAGES } from '@/constants'
import { aiService } from './ai.service'

export class NutritionService extends BaseService {
  /**
   * Analyze food using AI
   */
  async analyzeFood(foodDescription: string): Promise<FoodAnalysisResult | null> {
    return aiService.analyzeFood(foodDescription)
  }

  /**
   * Log nutrition entry
   */
  async logNutrition(foodData: Omit<NutritionLog, 'id' | 'user_id' | 'created_at'>): Promise<NutritionLog> {
    try {
      const user = await this.getCurrentUser()
      this.logOperation('logNutrition', { foodName: foodData.food_name })

      const { data, error } = await this.supabase
        .from('nutrition_logs')
        .insert({
          user_id: user.id,
          ...foodData
        })
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      this.handleError(error, ERROR_MESSAGES.NUTRITION_LOG_FAILED)
    }
  }

  /**
   * Get nutrition logs for a specific date
   */
  async getNutritionLogsByDate(date: string): Promise<NutritionLog[]> {
    try {
      const user = await this.getCurrentUser()
      this.logOperation('getNutritionLogsByDate', { date })

      const { data, error } = await this.supabase
        .from('nutrition_logs')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', date)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Get nutrition logs error:', error)
      return []
    }
  }

  /**
   * Get nutrition summary for a date
   */
  async getNutritionSummary(date: string): Promise<NutritionSummary> {
    const logs = await this.getNutritionLogsByDate(date)
    
    return logs.reduce(
      (summary, log) => ({
        totalCalories: summary.totalCalories + log.calories,
        totalProtein: summary.totalProtein + log.protein,
        totalCarbs: summary.totalCarbs + log.carbs,
        totalFat: summary.totalFat + log.fat,
        mealCount: summary.mealCount + 1
      }),
      {
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
        mealCount: 0
      }
    )
  }

  /**
   * Delete nutrition log
   */
  async deleteNutritionLog(logId: string): Promise<void> {
    try {
      this.logOperation('deleteNutritionLog', { logId })

      const { error } = await this.supabase
        .from('nutrition_logs')
        .delete()
        .eq('id', logId)

      if (error) throw error
    } catch (error) {
      this.handleError(error, 'delete nutrition log')
    }
  }
}

// Export singleton instance
export const nutritionService = new NutritionService()
