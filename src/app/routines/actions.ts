'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

interface Exercise {
  id: string
  sets?: number
  reps?: number
}

export async function createRoutine(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const name = formData.get('name') as string
  const notes = formData.get('notes') as string
  // Parse the full exercise objects
  const exercises = JSON.parse(formData.get('exercises') as string)

  if (!name) {
    return { error: 'Routine name is required' }
  }

  // 1. Create Routine
  const { data: routine, error: routineError } = await supabase
    .from('routines')
    .insert({
      user_id: user.id,
      name,
      notes
    })
    .select()
    .single()

  if (routineError) {
    console.error('Error creating routine:', routineError)
    return { error: 'Failed to create routine' }
  }

  // 2. Add Exercises to Routine
  if (exercises.length > 0) {
    const routineExercises = exercises.map((ex: Exercise, index: number) => ({
      routine_id: routine.id,
      exercise_id: ex.id,
      order_index: index,
      sets: ex.sets || 3,
      reps: ex.reps || 10
    }))

    const { error: exercisesError } = await supabase
      .from('routine_exercises')
      .insert(routineExercises)

    if (exercisesError) {
      console.error('Error adding exercises to routine:', exercisesError)
      // Should probably delete the routine if this fails, but keeping it simple for now
      return { error: 'Failed to add exercises to routine' }
    }
  }

  revalidatePath('/workout/start')
  redirect('/workout/start')
}
