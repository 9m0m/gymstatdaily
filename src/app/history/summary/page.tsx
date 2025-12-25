import { createClient } from '@/utils/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Sparkles, Trophy, Calendar, Dumbbell } from "lucide-react"
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { generateWorkoutSummary } from '@/utils/gemini'

export default async function MonthlySummaryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Get user profile for goal
  const { data: profile } = await supabase
    .from('profiles')
    .select('username, goal')
    .eq('id', user.id)
    .single()

  // Get date range for last 30 days
  const endDate = new Date()
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - 30)

  const { data: workouts } = await supabase
    .from('workouts')
    .select('*, workout_sets(weight, reps, exercise_id, exercises(name))')
    .eq('user_id', user.id)
    .eq('status', 'completed')
    .gte('end_time', startDate.toISOString())
    .lte('end_time', endDate.toISOString())
    .order('end_time', { ascending: false })

  if (!workouts || workouts.length === 0) {
    return (
      <div className="container max-w-md mx-auto p-4 space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/history"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <h1 className="text-xl font-bold">Tổng kết tháng</h1>
        </div>
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            Chưa có dữ liệu tập luyện trong 30 ngày qua.
          </CardContent>
        </Card>
      </div>
    )
  }

  // Calculate stats
  const totalWorkouts = workouts.length
  const totalVolume = workouts.reduce((acc, w) => {
    return acc + w.workout_sets.reduce((sAcc: number, s: { weight: number; reps: number }) => sAcc + (s.weight * s.reps), 0)
  }, 0)
  
  const totalDuration = workouts.reduce((acc, w) => {
    if (!w.start_time || !w.end_time) return acc
    return acc + (new Date(w.end_time).getTime() - new Date(w.start_time).getTime())
  }, 0)
  const avgDuration = Math.round((totalDuration / totalWorkouts) / 60000) // minutes

  // Find most frequent exercise
  const exerciseCounts: Record<string, number> = {}
  workouts.forEach(w => {
    w.workout_sets.forEach((s: { exercises?: { name: string } }) => {
      if (s.exercises?.name) {
        exerciseCounts[s.exercises.name] = (exerciseCounts[s.exercises.name] || 0) + 1
      }
    })
  })
  const favoriteExercise = Object.entries(exerciseCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'

  // Check for existing summary generated in the last 24 hours to save costs/quota
  const oneDayAgo = new Date(new Date().getTime() - 24 * 60 * 60 * 1000).toISOString()
  const { data: existingSummary } = await supabase
    .from('workout_summaries')
    .select('summary_text')
    .eq('user_id', user.id)
    .gte('created_at', oneDayAgo)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  let summaryText = existingSummary?.summary_text

  if (!summaryText) {
    // Generate AI Summary if not cached
    summaryText = await generateWorkoutSummary(
      profile?.username || 'Bạn',
      profile?.goal || 'maintain',
      workouts,
      totalVolume,
      totalWorkouts
    )

    // Save to DB for caching
    if (summaryText) {
      await supabase.from('workout_summaries').insert({
        user_id: user.id,
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
        summary_text: summaryText,
        metrics: {
          total_workouts: totalWorkouts,
          total_volume: totalVolume,
          favorite_exercise: favoriteExercise
        }
      })
    }
  }

  return (
    <div className="container max-w-md mx-auto p-4 pb-24 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/history"><ArrowLeft className="h-5 w-5" /></Link>
        </Button>
        <h1 className="text-xl font-bold">Tổng kết tháng (AI)</h1>
      </div>

      <Card className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white border-none">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-purple-100 mb-2">
            <Sparkles className="h-5 w-5" />
            <span className="font-medium">AI Insight (Gemini 2.0 Flash)</span>
          </div>
          <div className="prose prose-invert prose-sm max-w-none">
            <div className="whitespace-pre-wrap font-medium leading-relaxed">
              {summaryText}
            </div>
          </div>
          <div className="text-xs text-purple-200/80 pt-4 border-t border-purple-400/30 italic">
            * Thông tin được tạo bởi AI dựa trên dữ liệu tập luyện của bạn. Chỉ mang tính chất tham khảo.
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4 flex flex-col items-center justify-center text-center h-full">
            <Trophy className="h-8 w-8 text-yellow-500 mb-2" />
            <p className="text-2xl font-bold">{totalWorkouts}</p>
            <p className="text-xs text-muted-foreground">Buổi tập</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col items-center justify-center text-center h-full">
            <Dumbbell className="h-8 w-8 text-blue-500 mb-2" />
            <p className="text-2xl font-bold">{(totalVolume / 1000).toFixed(1)}k</p>
            <p className="text-xs text-muted-foreground">Kg tổng cộng</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="h-4 w-4" /> Chi tiết hoạt động
          </CardTitle>
        </CardHeader>
        <CardContent>
            <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                    <span className="text-muted-foreground">Thời gian trung bình</span>
                    <span className="font-medium">{avgDuration} phút</span>
                </div>
                <div className="flex justify-between items-center border-b pb-2">
                    <span className="text-muted-foreground">Bài tập yêu thích</span>
                    <span className="font-medium">{favoriteExercise}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Tần suất</span>
                    <span className="font-medium">{(totalWorkouts / 4).toFixed(1)} buổi/tuần</span>
                </div>
            </div>
        </CardContent>
      </Card>
    </div>
  )
}
