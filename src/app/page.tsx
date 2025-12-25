import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, History, TrendingUp } from 'lucide-react'
import Link from 'next/link'

export default async function Dashboard() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('username')
    .eq('id', user.id)
    .single()

  // Fetch recent workouts
  const { data: recentWorkouts } = await supabase
    .from('workouts')
    .select('*, workout_sets(weight, reps)')
    .eq('user_id', user.id)
    .eq('status', 'completed')
    .order('end_time', { ascending: false })
    .limit(3)

  return (
    <div className='container max-w-md mx-auto p-4 space-y-6 pb-24'>
      <header className='flex items-center justify-between'>
        <div>
          <h1 className='text-2xl font-bold'>Xin chào, {profile?.username || 'Gym Rat'} 👋</h1>
          <p className='text-muted-foreground'>Sẵn sàng bùng nổ hôm nay chưa?</p>
        </div>
      </header>

      <section>
        <Card className='bg-primary text-primary-foreground overflow-hidden relative'>
          <CardContent className='p-6'>
            <div className='relative z-10'>
              <h2 className='text-xl font-bold mb-2'>Bắt đầu tập luyện</h2>
              <p className='text-primary-foreground/80 mb-4 text-sm'>Ghi lại số hiệp, số lần và theo dõi tiến độ.</p>
              <Button variant='secondary' asChild className='w-full font-semibold'>
                <Link href='/workout/start'>
                  <Plus className='mr-2 h-4 w-4' /> Bắt đầu buổi tập trống
                </Link>
              </Button>
            </div>
            {/* Decorative background circle */}
            <div className='absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-2xl' />
          </CardContent>
        </Card>
      </section>

      <section className='space-y-3'>
        <div className='flex items-center justify-between'>
          <h3 className='font-semibold text-lg'>Hoạt động gần đây</h3>
          <Link href='/history' className='text-sm text-primary hover:underline'>Xem tất cả</Link>
        </div>
        
        {recentWorkouts && recentWorkouts.length > 0 ? (
          <div className='space-y-3'>
            {recentWorkouts.map((workout) => {
              const totalVolume = workout.workout_sets.reduce((acc: number, set: any) => acc + (set.weight * set.reps), 0)
              
              return (
                <Card key={workout.id}>
                    <CardHeader className='p-4 pb-2'>
                      <CardTitle className='text-base'>{workout.name}</CardTitle>
                      <p className='text-xs text-muted-foreground'>
                        {new Date(workout.start_time).toLocaleDateString()}
                      </p>
                    </CardHeader>
                    <CardContent className='p-4 pt-0'>
                      <div className='flex items-center gap-4 text-sm text-muted-foreground mb-3'>
                        <div className='flex items-center gap-1'>
                          <History className='h-3 w-3' /> 
                          {workout.end_time 
                            ? `${Math.round((new Date(workout.end_time).getTime() - new Date(workout.start_time).getTime()) / 60000)}m`
                            : 'Đang diễn ra'}
                        </div>
                        <div className='flex items-center gap-1'>
                          <TrendingUp className='h-3 w-3' />
                          {totalVolume.toLocaleString()} kg
                        </div>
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
          </div>
        ) : (
          <Card className='border-dashed'>
            <CardContent className='p-6 text-center text-muted-foreground'>
              <p>Chưa có buổi tập nào.</p>
              <p className='text-sm'>Hành trình của bạn bắt đầu từ một lần đẩy!</p>
            </CardContent>
          </Card>
        )}
      </section>

      <section className='space-y-3'>
        <h3 className='font-semibold text-lg'>Tóm tắt dinh dưỡng</h3>
        <Card>
          <CardContent className='p-4 flex items-center justify-between'>
            <div>
              <p className='text-sm font-medium'>Calo nạp vào</p>
              <p className='text-2xl font-bold'>0 <span className='text-xs font-normal text-muted-foreground'>/ 2500 kcal</span></p>
            </div>
            <div className='h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary flex items-center justify-center text-xs font-bold'>
              0%
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
