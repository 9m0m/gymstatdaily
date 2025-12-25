import { createClient } from '@/utils/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Utensils, Activity, Flame, Target, ArrowLeft } from "lucide-react"
import { redirect } from 'next/navigation'
import { calculateBMR, calculateTDEE, calculateTargetCalories } from '@/utils/calculations'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { FoodAnalyzer } from '@/components/nutrition/FoodAnalyzer'

export default async function NutritionPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile?.height || !profile?.weight || !profile?.age) {
    return (
      <div className="container max-w-md mx-auto p-4 pb-24 space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-bold">Dinh dưỡng</h1>
        </div>
        <Card>
          <CardContent className="p-8 text-center space-y-4">
            <div className="mx-auto w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <Utensils className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Chưa đủ thông tin</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Vui lòng cập nhật chiều cao, cân nặng và tuổi trong hồ sơ để tính toán chỉ số dinh dưỡng.
              </p>
              <Button asChild>
                <Link href="/profile">Cập nhật hồ sơ</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const bmr = calculateBMR(profile.weight, profile.height, profile.age, profile.gender || 'male')
  const tdee = calculateTDEE(bmr, profile.activity_level || 'sedentary')
  const targetCalories = calculateTargetCalories(tdee, profile.goal || 'maintain')

  return (
    <div className="container max-w-md mx-auto p-4 pb-24 space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <Link href="/">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-xl font-bold">Dinh dưỡng & Calories</h1>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-blue-50 border-blue-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-900">BMR</span>
            </div>
            <p className="text-2xl font-bold text-blue-700">{Math.round(bmr)}</p>
            <p className="text-xs text-blue-600">Calories cơ bản</p>
          </CardContent>
        </Card>

        <Card className="bg-orange-50 border-orange-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Flame className="h-4 w-4 text-orange-600" />
              <span className="text-sm font-medium text-orange-900">TDEE</span>
            </div>
            <p className="text-2xl font-bold text-orange-700">{Math.round(tdee)}</p>
            <p className="text-xs text-orange-600">Tiêu thụ hàng ngày</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-primary text-primary-foreground">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            <CardTitle className="text-lg">Mục tiêu hàng ngày</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-bold">{Math.round(targetCalories)}</span>
            <span className="text-lg opacity-80 mb-1">kcal</span>
          </div>
          <p className="text-sm opacity-80 mt-2">
            Để {profile.goal === 'lose' ? 'giảm cân' : profile.goal === 'gain' ? 'tăng cân' : 'giữ cân'} với mức độ vận động hiện tại.
          </p>
        </CardContent>
      </Card>

      <FoodAnalyzer />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Thông tin chỉ số</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>
            <strong>BMR (Basal Metabolic Rate):</strong> Lượng calo cơ thể cần để duy trì các chức năng sống cơ bản khi nghỉ ngơi hoàn toàn.
          </p>
          <p>
            <strong>TDEE (Total Daily Energy Expenditure):</strong> Tổng lượng calo bạn tiêu thụ trong một ngày, bao gồm cả vận động và tập luyện.
          </p>
          <div className="pt-4 mt-4 border-t text-xs text-muted-foreground italic">
            * Lưu ý: Các chỉ số trên chỉ mang tính chất tham khảo dựa trên công thức khoa học (Mifflin-St Jeor). Kết quả thực tế có thể thay đổi tùy thuộc vào cơ địa và lối sống của mỗi người.
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
