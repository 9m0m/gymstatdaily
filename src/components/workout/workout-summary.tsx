'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Clock, Calendar, TrendingUp, ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

interface WorkoutSet {
  id: string
  exercise_id: string
  exercises: {
    id: string
    name: string
  }
  set_number: number
  weight: number
  reps: number
}

interface Workout {
  name: string
  start_time: string
  end_time: string
  workout_sets: WorkoutSet[]
}

interface WorkoutSummaryProps {
  workout: Workout
}

export default function WorkoutSummary({ workout }: WorkoutSummaryProps) {
  const router = useRouter()

  // Group sets by exercise
  const exercisesMap = new Map()
  if (workout.workout_sets) {
    workout.workout_sets.forEach((set: WorkoutSet) => {
      if (!exercisesMap.has(set.exercise_id)) {
        exercisesMap.set(set.exercise_id, {
          exercise: set.exercises,
          sets: []
        })
      }
      exercisesMap.get(set.exercise_id).sets.push(set)
    })
  }

  // Sort sets by set_number
  exercisesMap.forEach((value) => {
    value.sets.sort((a: WorkoutSet, b: WorkoutSet) => a.set_number - b.set_number)
  })

  const duration = workout.end_time && workout.start_time 
    ? Math.round((new Date(workout.end_time).getTime() - new Date(workout.start_time).getTime()) / 60000)
    : 0

  const totalVolume = workout.workout_sets.reduce((acc: number, set: WorkoutSet) => acc + (set.weight * set.reps), 0)

  return (
    <div className="flex flex-col h-full space-y-6 pb-24">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">{workout.name}</h1>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground pl-2">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>{new Date(workout.start_time).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{duration} phút</span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp className="h-4 w-4" />
            <span>{totalVolume.toLocaleString()} kg</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {Array.from(exercisesMap.values()).map(({ exercise, sets }) => (
          <Card key={exercise.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base text-primary">{exercise.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid grid-cols-3 gap-2 text-xs font-medium text-muted-foreground mb-1 text-center">
                <div>Hiệp</div>
                <div>kg</div>
                <div>Lần</div>
              </div>
              
              {sets.map((set: WorkoutSet, index: number) => (
                <div key={set.id} className="grid grid-cols-3 gap-2 items-center text-sm">
                  <div className="text-center font-medium bg-gray-100 rounded py-1">
                    {index + 1}
                  </div>
                  <div className="text-center">
                    {set.weight}
                  </div>
                  <div className="text-center">
                    {set.reps}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
