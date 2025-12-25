export type UserGoal = 'gain' | 'lose' | 'maintain'
export type Gender = 'male' | 'female' | 'other'

export interface Profile {
  id: string
  user_id: string
  full_name: string
  age?: number | null
  gender?: Gender | null
  weight?: number | null
  height?: number | null
  goal: UserGoal
  created_at: string
  updated_at: string
}

export interface ProfileFormData {
  full_name: string
  age?: number
  gender?: Gender
  weight?: number
  height?: number
  goal: UserGoal
}
