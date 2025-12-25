'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Trash2, Check, Clock, Plus } from "lucide-react"
import { addSet, updateSet, deleteSet, finishWorkout, addExerciseToWorkout } from '@/app/workout/actions'
import ExerciseSelector from './exercise-selector'
import ExerciseHistoryDisplay from './exercise-history-display'
import type { Exercise, Workout, WorkoutSet } from '@/types'

interface WorkoutSessionProps {
  workout: Workout
}

export default function WorkoutSession({ workout }: WorkoutSessionProps) {
  const [loading, setLoading] = useState(false)

  // Group sets by exercise
  const exercisesMap = new Map<string, { exercise: Exercise; sets: WorkoutSet[] }>()
  if (workout.workout_sets) {
    workout.workout_sets.forEach((set: WorkoutSet) => {
      if (!exercisesMap.has(set.exercise_id)) {
        exercisesMap.set(set.exercise_id, {
          exercise: set.exercises,
          sets: []
        })
      }
      exercisesMap.get(set.exercise_id)!.sets.push(set)
    })
  }

  // Sort sets by set_number
  exercisesMap.forEach((value: { exercise: Exercise; sets: WorkoutSet[] }) => {
    value.sets.sort((a: WorkoutSet, b: WorkoutSet) => a.set_number - b.set_number)
  })

  const handleAddExercise = async (exercise: Exercise) => {
    setLoading(true)
    await addExerciseToWorkout(workout.id, exercise.id)
    setLoading(false)
  }

  const handleAddSet = async (exerciseId: string, currentSets: WorkoutSet[]) => {
    const nextSetNumber = currentSets.length + 1
    const lastSet = currentSets[currentSets.length - 1]
    await addSet(workout.id, exerciseId, nextSetNumber, lastSet?.weight || 0, lastSet?.reps || 0)
  }

  const handleUpdateSet = async (setId: string, field: 'weight' | 'reps' | 'completed', value: number | boolean) => {
    await updateSet(setId, workout.id, { [field]: value } as Partial<WorkoutSet>)
  }

  const handleDeleteSet = async (setId: string) => {
    await deleteSet(setId, workout.id)
  }

  const handleFinish = async () => {
    setLoading(true)
    await finishWorkout(workout.id)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between py-4">
        <div>
          <h1 className="text-xl font-bold">{workout.name}</h1>
          <div className="flex items-center text-sm text-muted-foreground">
            <Clock className="mr-1 h-3 w-3" />
            <span>Đang diễn ra</span>
          </div>
        </div>
        <Button onClick={handleFinish} disabled={loading}>Hoàn thành</Button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pb-20">
        {Array.from(exercisesMap.values()).map(({ exercise, sets }) => (
          <Card key={exercise.id}>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-base text-primary">{exercise.name}</CardTitle>
                  <ExerciseHistoryDisplay exerciseId={exercise.id} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid grid-cols-10 gap-2 text-xs font-medium text-muted-foreground mb-1 text-center">
                <div className="col-span-1">Hiệp</div>
                <div className="col-span-3">kg</div>
                <div className="col-span-3">Lần</div>
                <div className="col-span-2">Xong</div>
                <div className="col-span-1"></div>
              </div>
              
              {sets.map((set: WorkoutSet, index: number) => (
                <div key={set.id} className={`grid grid-cols-10 gap-2 items-center ${set.completed ? 'opacity-50' : ''}`}>
                  <div className="col-span-1 text-center font-medium bg-gray-100 rounded py-1 text-sm">
                    {index + 1}
                  </div>
                  <div className="col-span-3">
                    <Input 
                      type="number" 
                      defaultValue={set.weight} 
                      className="h-8 text-center p-0"
                      onBlur={(e) => handleUpdateSet(set.id, 'weight', parseFloat(e.target.value))}
                    />
                  </div>
                  <div className="col-span-3">
                    <Input 
                      type="number" 
                      defaultValue={set.reps} 
                      className="h-8 text-center p-0"
                      onBlur={(e) => handleUpdateSet(set.id, 'reps', parseInt(e.target.value))}
                    />
                  </div>
                  <div className="col-span-2 flex justify-center">
                    <Checkbox 
                      checked={set.completed} 
                      onCheckedChange={(checked) => handleUpdateSet(set.id, 'completed', checked === true)}
                      className="h-6 w-6"
                    />
                  </div>
                  <div className="col-span-1 flex justify-center">
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => handleDeleteSet(set.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}

              <Button 
                variant="secondary" 
                size="sm" 
                className="w-full mt-2"
                onClick={() => handleAddSet(exercise.id, sets)}
              >
                <Plus className="mr-1 h-3 w-3" /> Thêm hiệp
              </Button>
            </CardContent>
          </Card>
        ))}

        <ExerciseSelector onSelect={handleAddExercise} />
      </div>
    </div>
  )
}
