'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { searchExercises } from '@/app/workout/actions'
import { Plus, Search } from "lucide-react"
import type { Exercise } from '@/types'

interface ExerciseSelectorProps {
  onSelect: (exercise: Exercise) => void
}

export default function ExerciseSelector({ onSelect }: ExerciseSelectorProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query.length > 1) {
        setLoading(true)
        const results = await searchExercises(query)
        setExercises(results)
        setLoading(false)
      } else {
        setExercises([])
      }
    }, 300)

    return () => clearTimeout(delayDebounceFn)
  }, [query])

  const handleSelect = (exercise: Exercise) => {
    onSelect(exercise)
    setOpen(false)
    setQuery('')
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full mt-4" variant="outline">
          <Plus className="mr-2 h-4 w-4" /> Thêm bài tập
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Thêm bài tập</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Tìm kiếm bài tập..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-8"
            />
          </div>
          <div className="max-h-[300px] overflow-y-auto space-y-2">
            {loading && <p className="text-center text-sm text-muted-foreground">Đang tìm...</p>}
            {!loading && exercises.length === 0 && query.length > 1 && (
              <p className="text-center text-sm text-muted-foreground">Không tìm thấy bài tập nào.</p>
            )}
            {exercises.map((exercise) => (
              <div
                key={exercise.id}
                className="flex items-center justify-between p-2 hover:bg-accent rounded-md cursor-pointer"
                onClick={() => handleSelect(exercise)}
              >
                <div>
                  <p className="font-medium">{exercise.name}</p>
                  <p className="text-xs text-muted-foreground">{exercise.muscle_group}</p>
                </div>
                <Plus className="h-4 w-4 text-muted-foreground" />
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
