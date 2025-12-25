import { createClient } from '@/utils/supabase/server'
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, TrendingUp, Sparkles, ArrowLeft } from "lucide-react"
import { redirect } from 'next/navigation'
import Link from 'next/link'
import PaginationControls from "@/components/ui/pagination-controls"

interface WorkoutSet {
  weight: number
  reps: number
}

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const params = await searchParams

  if (!user) redirect('/login')

  const page = params.page ? parseInt(params.page as string) : 1
  const per_page = params.per_page ? parseInt(params.per_page as string) : 5
  const start = (page - 1) * per_page
  const end = start + per_page - 1

  const { data: workouts, count } = await supabase
    .from('workouts')
    .select('*, workout_sets(weight, reps)', { count: 'exact' })
    .eq('user_id', user.id)
    .eq('status', 'completed')
    .order('end_time', { ascending: false })
    .range(start, end)

  const totalPages = count ? Math.ceil(count / per_page) : 1

  return (
    <div className="container max-w-md mx-auto p-4 pb-24 space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Link href="/">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-xl font-bold flex-1">Lịch sử tập luyện</h1>
        <Button variant="outline" size="sm" asChild className="gap-2">
            <Link href="/history/summary">
                <Sparkles className="h-4 w-4 text-purple-500" />
                AI Summary
            </Link>
        </Button>
      </div>

      <div className="space-y-3">
        {workouts?.map((workout) => {
            const totalVolume = workout.workout_sets.reduce((acc: number, set: WorkoutSet) => acc + (set.weight * set.reps), 0)
            const duration = workout.end_time && workout.start_time 
                ? Math.round((new Date(workout.end_time).getTime() - new Date(workout.start_time).getTime()) / 60000)
                : 0

            return (
              <Card key={workout.id}>
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-base">{workout.name}</CardTitle>
                  <div className="flex items-center text-xs text-muted-foreground gap-2">
                    <span className="flex items-center"><Calendar className="mr-1 h-3 w-3" /> {new Date(workout.start_time).toLocaleDateString()}</span>
                    <span className="flex items-center"><Clock className="mr-1 h-3 w-3" /> {duration} phút</span>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-2">
                    <div className="flex items-center gap-2 text-sm font-medium mb-3">
                        <TrendingUp className="h-4 w-4 text-primary" />
                        {totalVolume.toLocaleString()} kg
                    </div>
                    <Button variant="outline" size="sm" className="w-full" asChild>
                        <Link href={`/workout/${workout.id}`}>
                            Xem lại bài tập
                        </Link>
                    </Button>
                </CardContent>
              </Card>
            )
        })}
        {workouts?.length === 0 && (
            <p className="text-center text-muted-foreground py-8">Chưa có buổi tập nào hoàn thành.</p>
        )}
      </div>

      {count && count > per_page && (
        <PaginationControls
          hasNextPage={end < count - 1}
          hasPrevPage={start > 0}
          totalPages={totalPages}
        />
      )}
    </div>
  )
}
