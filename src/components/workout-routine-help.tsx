'use client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { HelpCircle, Dumbbell, CalendarDays } from "lucide-react"

export function WorkoutRoutineHelp() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
          <HelpCircle className="h-5 w-5" />
          <span className="sr-only">Hướng dẫn</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl text-center pb-2">Phân biệt Buổi tập & Lịch tập</DialogTitle>
          <DialogDescription className="text-center">
            Hiểu rõ hai khái niệm cốt lõi để sử dụng ứng dụng hiệu quả nhất.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="flex gap-4 items-start p-3 rounded-lg bg-secondary/20 border border-secondary">
            <div className="mt-1 bg-primary/10 p-2 rounded-full">
              <Dumbbell className="h-5 w-5 text-primary" />
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-base text-primary">Buổi tập (Workout)</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Là hành động <strong>tập luyện thực tế</strong> ngay bây giờ. Bạn sẽ ghi lại số hiệp, số lần và mức tạ. Khi hoàn thành, dữ liệu sẽ được lưu vào <strong>Lịch sử</strong> để theo dõi sự tiến bộ.
              </p>
            </div>
          </div>
          
          <div className="flex gap-4 items-start p-3 rounded-lg bg-secondary/20 border border-secondary">
            <div className="mt-1 bg-orange-500/10 p-2 rounded-full">
              <CalendarDays className="h-5 w-5 text-orange-600" />
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-base text-orange-600">Lịch tập (Routine)</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Là <strong>kế hoạch mẫu</strong> (ví dụ: &ldquo;Ngày Đẩy&rdquo;, &ldquo;Ngày Chân&rdquo;). Bạn tạo sẵn danh sách bài tập. Khi đi tập, chỉ cần chọn Lịch tập và bấm <strong>&ldquo;Bắt đầu&rdquo;</strong> để vào ngay Buổi tập mà không cần tìm lại bài.
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
