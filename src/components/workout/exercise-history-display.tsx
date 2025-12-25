'use client'

import { useEffect, useState } from 'react'
import { getExerciseHistory } from '@/app/workout/actions'
import { History } from 'lucide-react'

export default function ExerciseHistoryDisplay({ exerciseId }: { exerciseId: string }) {
  const [history, setHistory] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getExerciseHistory(exerciseId).then((res) => {
      if (res.data) {
        setHistory(res.data)
      }
      setLoading(false)
    })
  }, [exerciseId])

  if (loading) return null
  if (!history) return null

  return (
    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
      <History className="h-3 w-3" />
      <span>
        Lần trước: {history.weight}kg x {history.reps} ({new Date(history.created_at).toLocaleDateString()})
      </span>
    </div>
  )
}
