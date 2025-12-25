'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const height = parseFloat(formData.get('height') as string)
  const weight = parseFloat(formData.get('weight') as string)
  const age = parseInt(formData.get('age') as string)
  const gender = formData.get('gender') as string
  const activityLevel = formData.get('activityLevel') as string
  const goal = formData.get('goal') as string

  const updates = {
    height,
    weight,
    age,
    gender,
    activity_level: activityLevel,
    goal,
    updated_at: new Date().toISOString(),
  }

  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id)

  if (error) {
    console.error('Error updating profile:', error)
    return { error: 'Failed to update profile' }
  }

  revalidatePath('/profile')
  revalidatePath('/nutrition')
  return { success: 'Profile updated successfully' }
}
