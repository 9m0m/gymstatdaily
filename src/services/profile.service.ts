import { BaseService } from './base.service'
import type { Profile, ProfileFormData } from '@/types'
import { ERROR_MESSAGES } from '@/constants'

export class ProfileService extends BaseService {
  /**
   * Get user profile
   */
  async getProfile(): Promise<Profile | null> {
    try {
      const user = await this.getCurrentUser()
      this.logOperation('getProfile')

      const { data, error } = await this.supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Get profile error:', error)
      return null
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(profileData: ProfileFormData): Promise<Profile> {
    try {
      const user = await this.getCurrentUser()
      this.logOperation('updateProfile', { name: profileData.full_name })

      const { data, error } = await this.supabase
        .from('profiles')
        .update({
          ...profileData,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      this.handleError(error, ERROR_MESSAGES.PROFILE_UPDATE_FAILED)
    }
  }

  /**
   * Create user profile (typically called after signup)
   */
  async createProfile(profileData: ProfileFormData): Promise<Profile> {
    try {
      const user = await this.getCurrentUser()
      this.logOperation('createProfile', { name: profileData.full_name })

      const { data, error } = await this.supabase
        .from('profiles')
        .insert({
          user_id: user.id,
          ...profileData
        })
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      this.handleError(error, 'create profile')
    }
  }
}

// Export singleton instance
export const profileService = new ProfileService()
