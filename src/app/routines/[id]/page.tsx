import { createClient } from '@/utils/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Play, Dumbbell, Calendar } from "lucide-react"
import Link from 'next/link'
import { startWorkout } from '@/app/workout/actions'

interface RoutineExercise {
  id: string
  order_index: number
  sets: number
  reps: number
  exercises: {
    id: string
    name: string
    muscle_group: string
    equipment: string
  }
}

export default async function RoutineDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch routine with exercises
  const { data: routine, error } = await supabase
    .from('routines')
    .select(`
      *,
      routine_exercises (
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

  if (error || !routine) {
    return notFound()
  }

  // Sort exercises by order_index
  if (routine.routine_exercises) {
    routine.routine_exercises.sort((a: RoutineExercise, b: RoutineExercise) => a.order_index - b.order_index)
  }

  return (
    <div className="container max-w-md mx-auto p-4 pb-24 space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <Link href="/workout/start">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-xl font-bold">Chi tiết lịch tập</h1>
      </div>

      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-primary">{routine.name}</h2>
          {routine.notes && (
            <p className="text-muted-foreground mt-2">{routine.notes}</p>
          )}
          <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Đã tạo {new Date(routine.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Dumbbell className="h-5 w-5" />
            Bài tập ({routine.routine_exercises?.length || 0})
          </h3>
          
          {routine.routine_exercises && routine.routine_exercises.length > 0 ? (
            <div className="space-y-3">
              {routine.routine_exercises.map((re: RoutineExercise, index: number) => (
                <Card key={re.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs font-medium">
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-medium">{re.exercises.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {re.sets} hiệp × {re.reps} lần
                        </p>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded">
                      {re.exercises.muscle_group}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm italic">Chưa có bài tập nào trong lịch tập này.</p>
          )}
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t md:relative md:border-t-0 md:bg-transparent md:p-0">
          <div className="max-w-md mx-auto">
            <form action={startWorkout} className="w-full">
              <input type="hidden" name="name" value={routine.name} />
              <input type="hidden" name="routineId" value={routine.id} />
              <Button className="w-full" size="lg">
                <Play className="mr-2 h-4 w-4" />
                Start This Routine
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}