import { createClient } from '@/utils/supabase/server'
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, ArrowLeft } from "lucide-react"
import Link from 'next/link'
import PaginationControls from "@/components/ui/pagination-controls"

export default async function ExercisesPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ q?: string; page?: string; per_page?: string }> 
}) {
  const supabase = await createClient()
  const params = await searchParams
  const query = params.q || ''
  const page = params.page ? parseInt(params.page) : 1
  const per_page = params.per_page ? parseInt(params.per_page) : 10
  const start = (page - 1) * per_page
  const end = start + per_page - 1

  let dbQuery = supabase
    .from('exercises')
    .select('*', { count: 'exact' })
  
  if (query) {
    dbQuery = dbQuery.ilike('name', `%${query}%`)
  }

  const { data: exercises, count } = await dbQuery.range(start, end)
  const totalPages = count ? Math.ceil(count / per_page) : 1

  return (
    <div className="container max-w-md mx-auto p-4 pb-24 space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Link href="/">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-xl font-bold">Danh sách bài tập</h1>
      </div>
      
      <form className="flex gap-2">
        <Input name="q" placeholder="Tìm kiếm bài tập..." defaultValue={query} />
        <Button type="submit" size="icon">
          <Search className="h-4 w-4" />
        </Button>
      </form>

      <div className="space-y-2">
        {exercises?.map((exercise) => (
          <Card key={exercise.id}>
            <CardHeader className="p-4">
              <CardTitle className="text-base">{exercise.name}</CardTitle>
              <p className="text-xs text-muted-foreground">{exercise.muscle_group} • {exercise.equipment}</p>
            </CardHeader>
          </Card>
        ))}
        {exercises?.length === 0 && (
            <p className="text-center text-muted-foreground py-8">Không tìm thấy bài tập nào.</p>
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
