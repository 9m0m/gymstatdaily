import { createClient } from '@/utils/supabase/server'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Play, Dumbbell } from "lucide-react"
import { startWorkout } from '../actions'
import Link from 'next/link'
import { WorkoutRoutineHelp } from "@/components/workout-routine-help"
import PaginationControls from "@/components/ui/pagination-controls"

export default async function StartWorkoutPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const params = await searchParams

  const page = params.page ? parseInt(params.page as string) : 1
  const per_page = params.per_page ? parseInt(params.per_page as string) : 5
  const start = (page - 1) * per_page
  const end = start + per_page - 1

  // Fetch user routines with pagination
  const { data: routines, count } = await supabase
    .from('routines')
    .select('*', { count: 'exact' })
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })
    .range(start, end)

  const totalPages = count ? Math.ceil(count / per_page) : 1

  return (
    <div className="container max-w-md mx-auto p-4 pb-24 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Bắt đầu tập luyện</h1>
        <WorkoutRoutineHelp />
      </div>

      {/* Quick Start Section */}
      <section>
        <h2 className="text-lg font-semibold mb-3">Bắt đầu nhanh</h2>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Buổi tập trống</CardTitle>
            <CardDescription>Bắt đầu một buổi tập mới từ đầu</CardDescription>
          </CardHeader>
          <CardFooter>
            <form action={startWorkout} className="w-full">
              <Button className="w-full" size="lg" type="submit">
                <Plus className="mr-2 h-4 w-4" />
                Bắt đầu buổi tập trống
              </Button>
            </form>
          </CardFooter>
        </Card>
      </section>

      {/* Routines Section */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Lịch tập của tôi</h2>
          <Link href="/routines/new">
            <Button variant="ghost" size="sm">
              <Plus className="h-4 w-4 mr-1" /> Tạo lịch tập mới
            </Button>
          </Link>
        </div>

        <div className="space-y-3">
          {routines && routines.length > 0 ? (
            routines.map((routine) => (
              <Card key={routine.id}>
                <CardHeader className="pb-3">
                  <CardTitle>{routine.name}</CardTitle>
                  {routine.notes && <CardDescription>{routine.notes}</CardDescription>}
                </CardHeader>
                <CardFooter className="flex gap-2">
                  <Link href={`/routines/${routine.id}`} className="flex-1">
                    <Button variant="outline" className="w-full">
                      Chi tiết
                    </Button>
                  </Link>
                  <form action={startWorkout} className="flex-1">
                    <input type="hidden" name="name" value={routine.name} />
                    <input type="hidden" name="routineId" value={routine.id} />
                    <Button className="w-full" variant="secondary" type="submit">
                      <Play className="mr-2 h-4 w-4" />
                      Bắt đầu
                    </Button>
                  </form>
                </CardFooter>
              </Card>
            ))
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed">
              <Dumbbell className="mx-auto h-8 w-8 text-gray-400 mb-2" />
              <p className="text-sm text-gray-500 mb-4">Chưa có lịch tập nào</p>
              <Link href="/routines/new">
                <Button variant="outline" size="sm">Tạo lịch tập đầu tiên của bạn</Button>
              </Link>
            </div>
          )}
        </div>

        {count && count > per_page && (
          <PaginationControls
            hasNextPage={end < count - 1}
            hasPrevPage={start > 0}
            totalPages={totalPages}
          />
        )}
      </section>
    </div>
  )
}
