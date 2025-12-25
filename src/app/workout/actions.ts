'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function startWorkout(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const name = formData.get('name') as string || 'Evening Workout'
  const routineId = formData.get('routineId') as string | null

  // 1. Create the workout entry
  const { data: workout, error } = await supabase
    .from('workouts')
    .insert({
      user_id: user.id,
      name: name,
      routine_id: routineId || null,
      status: 'in_progress',
      start_time: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating workout:', error)
    throw new Error('Failed to start workout')
  }

  // 2. If started from a routine, copy exercises
  if (routineId) {
    const { data: routineExercises } = await supabase
      .from('routine_exercises')
      .select('*')
      .eq('routine_id', routineId)
      .order('order_index')

    if (routineExercises && routineExercises.length > 0) {
      const workoutSets = []
      
      for (const re of routineExercises) {
        const targetSets = re.sets || 3
        for (let i = 1; i <= targetSets; i++) {
          workoutSets.push({
            workout_id: workout.id,
            exercise_id: re.exercise_id,
            set_number: i,
            weight: 0,
            reps: re.reps || 0,
            completed: false
          })
        }
      }

      if (workoutSets.length > 0) {
        await supabase.from('workout_sets').insert(workoutSets)
      }
    }
  }

  revalidatePath('/')
  redirect(`/workout/${workout.id}`)
}

export async function addSet(workoutId: string, exerciseId: string, setNumber: number, previousWeight: number = 0, previousReps: number = 0) {
  const supabase = await createClient()
  const { error } = await supabase.from('workout_sets').insert({
    workout_id: workoutId,
    exercise_id: exerciseId,
    set_number: setNumber,
    weight: previousWeight,
    reps: previousReps,
    completed: false
  })
  
  if (error) console.error('Error adding set:', error)
  revalidatePath(`/workout/${workoutId}`)
}

export async function updateSet(setId: string, workoutId: string, data: { weight?: number, reps?: number, completed?: boolean }) {
  const supabase = await createClient()
  const { error } = await supabase.from('workout_sets').update(data).eq('id', setId)
  
  if (error) console.error('Error updating set:', error)
  revalidatePath(`/workout/${workoutId}`)
}

export async function deleteSet(setId: string, workoutId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('workout_sets').delete().eq('id', setId)
  
  if (error) console.error('Error deleting set:', error)
  revalidatePath(`/workout/${workoutId}`)
}

export async function finishWorkout(workoutId: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('workouts').update({
    status: 'completed',
    end_time: new Date().toISOString()
  }).eq('id', workoutId)

  if (error) console.error('Error finishing workout:', error)
  
  revalidatePath('/')
  redirect('/')
}

export async function addExerciseToWorkout(workoutId: string, exerciseId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase.from('workout_sets').insert({
    workout_id: workoutId,
    exercise_id: exerciseId,
    set_number: 1,
    weight: 0,
    reps: 0,
    completed: false
  })

  if (error) console.error('Error adding exercise:', error)
  revalidatePath(`/workout/${workoutId}`)
}

export async function searchExercises(query: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('exercises')
    .select('*')
    .ilike('name', `%${query}%`)
    .limit(20)
  
  if (error) return []
  return data
}

export async function getExerciseHistory(exerciseId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: 'Unauthorized' }

  // Find the last workout that contained this exercise
  const { data: lastSet, error } = await supabase
    .from('workout_sets')
    .select(`
      weight,
      reps,
      created_at,
      workouts!inner (
        status,
        start_time
      )
    `)
    .eq('exercise_id', exerciseId)
    .eq('workouts.status', 'completed')
    .eq('workouts.user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
    console.error('Error fetching history:', error)
    return { error: 'Failed to fetch history' }
  }

  return { data: lastSet }
}

