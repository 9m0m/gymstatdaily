'use client'

import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

export default function PaginationControls({ 
  hasNextPage, 
  hasPrevPage, 
  totalPages 
}: { 
  hasNextPage: boolean
  hasPrevPage: boolean
  totalPages: number
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const page = searchParams.get('page') ?? '1'
  const per_page = searchParams.get('per_page') ?? '5'

  return (
    <div className="flex items-center justify-center gap-2 mt-4">
      <Button
        variant="outline"
        size="sm"
        disabled={!hasPrevPage}
        onClick={() => {
          router.push(`?page=${Number(page) - 1}&per_page=${per_page}`)
        }}
      >
        <ChevronLeft className="h-4 w-4" />
        Trước
      </Button>

      <div className="text-sm text-muted-foreground">
        {page} / {totalPages}
      </div>

      <Button
        variant="outline"
        size="sm"
        disabled={!hasNextPage}
        onClick={() => {
          router.push(`?page=${Number(page) + 1}&per_page=${per_page}`)
        }}
      >
        Sau
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )
}
