import { createClient } from '@/utils/supabase/server'
import { notFound, redirect } from 'next/navigation'
import WorkoutSession from '@/components/workout/workout-session'
import WorkoutSummary from '@/components/workout/workout-summary'

export default async function WorkoutPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch workout with sets and exercises
  const { data: workout, error } = await supabase
    .from('workouts')
    .select(`
      *,
      workout_sets (
        *,
        exercises (
          id,
          name,
          muscle_group,
          equipment
        )
      )
    `)
    .eq('id', id)
    .single()

  if (error || !workout) {
    console.error('Error fetching workout:', error)
    return notFound()
  }

  // Verify ownership
  if (workout.user_id !== user.id) {
    return notFound()
  }

  if (workout.status === 'completed') {
    return (
      <div className="container max-w-md mx-auto py-4 px-4">
        <WorkoutSummary workout={workout} />
      </div>
    )
  }

  return (
    <div className="container max-w-md mx-auto h-[calc(100vh-4rem)] flex flex-col">
      <WorkoutSession workout={workout} />
    </div>
  )
}
