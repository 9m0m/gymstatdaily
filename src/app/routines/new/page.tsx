'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Trash2, GripVertical, Save, ArrowLeft } from "lucide-react"
import ExerciseSelector from '@/components/workout/exercise-selector'
import { createRoutine } from '../actions'
import { toast } from "sonner"
import { useRouter } from 'next/navigation'
import type { Exercise } from '@/types'

type RoutineExercise = Exercise & {
  sets: number
  reps: number
  weight: number
}

export default function NewRoutinePage() {
  const [name, setName] = useState('')
  const [notes, setNotes] = useState('')
  const [selectedExercises, setSelectedExercises] = useState<RoutineExercise[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()

  const handleAddExercise = (exercise: Exercise) => {
    if (!selectedExercises.find(e => e.id === exercise.id)) {
      setSelectedExercises([...selectedExercises, { ...exercise, sets: 3, reps: 10, weight: 0 }])
    } else {
        toast.error("Bài tập đã được thêm")
    }
  }

  const handleRemoveExercise = (id: string) => {
    setSelectedExercises(selectedExercises.filter(e => e.id !== id))
  }

  const handleUpdateExercise = (id: string, field: string, value: number) => {
    setSelectedExercises(selectedExercises.map(e => 
      e.id === id ? { ...e, [field]: value } : e
    ))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name) {
      toast.error("Vui lòng nhập tên lịch tập")
      return
    }

    setIsSubmitting(true)
    const formData = new FormData()
    formData.append('name', name)
    formData.append('notes', notes)
    // Send full exercise data including sets, reps, weight
    formData.append('exercises', JSON.stringify(selectedExercises.map(e => ({
      id: e.id,
      sets: e.sets,
      reps: e.reps,
      weight: e.weight
    }))))

    const res = await createRoutine(formData)
    setIsSubmitting(false)

    if (res?.error) {
      toast.error(res.error)
    } else {
      toast.success("Tạo lịch tập thành công")
      // Redirect is handled in server action, but just in case
    }
  }

  return (
    <div className="container max-w-md mx-auto p-4 pb-24 space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">Tạo lịch tập mới</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name">Tên lịch tập</Label>
          <Input 
            id="name" 
            placeholder="ví dụ: Ngày đẩy, Ngày chân" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">Ghi chú (Tùy chọn)</Label>
          <Textarea 
            id="notes" 
            placeholder="Tập trung vào kỹ thuật, nghỉ 2 phút..." 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Bài tập</Label>
          <div className="space-y-2">
            {selectedExercises.map((exercise, index) => (
              <Card key={exercise.id} className="bg-gray-50">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-muted-foreground w-4">{index + 1}</span>
                      <div>
                        <p className="font-medium text-sm">{exercise.name}</p>
                        <p className="text-xs text-muted-foreground">{exercise.muscle_group}</p>
                      </div>
                    </div>
                    <Button 
                      type="button"
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-destructive hover:text-destructive/90"
                      onClick={() => handleRemoveExercise(exercise.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label htmlFor={`sets-${exercise.id}`} className="text-xs">Sets</Label>
                      <Input 
                        id={`sets-${exercise.id}`}
                        type="number" 
                        min="1"
                        value={exercise.sets}
                        onChange={(e) => handleUpdateExercise(exercise.id, 'sets', parseInt(e.target.value) || 0)}
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor={`reps-${exercise.id}`} className="text-xs">Reps</Label>
                      <Input 
                        id={`reps-${exercise.id}`}
                        type="number" 
                        min="1"
                        value={exercise.reps}
                        onChange={(e) => handleUpdateExercise(exercise.id, 'reps', parseInt(e.target.value) || 0)}
                        className="h-8 text-sm"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {selectedExercises.length === 0 && (
              <div className="text-center p-8 border-2 border-dashed rounded-lg text-muted-foreground text-sm">
                Chưa có bài tập nào được thêm.
              </div>
            )}
          </div>

          <ExerciseSelector onSelect={handleAddExercise} />
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          <Save className="mr-2 h-4 w-4" />
          {isSubmitting ? 'Đang lưu...' : 'Lưu lịch tập'}
        </Button>
      </form>
    </div>
  )
}
