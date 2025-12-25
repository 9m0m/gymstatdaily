'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { updateProfile } from '@/app/profile/actions'
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

interface Profile {
  height?: number
  weight?: number
  age?: number
  gender?: string
  activity_level?: string
  goal?: string
}

interface ProfileFormProps {
  profile: Profile
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    const result = await updateProfile(formData)
    setLoading(false)

    if (result.error) {
      toast.error("Lỗi", {
        description: "Không thể cập nhật hồ sơ. Vui lòng thử lại.",
      })
    } else {
      toast.success("Thành công", {
        description: "Hồ sơ đã được cập nhật.",
      })
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="height">Chiều cao (cm)</Label>
          <Input 
            id="height" 
            name="height" 
            type="number" 
            placeholder="170" 
            defaultValue={profile?.height || ''} 
            required 
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="weight">Cân nặng (kg)</Label>
          <Input 
            id="weight" 
            name="weight" 
            type="number" 
            step="0.1" 
            placeholder="65" 
            defaultValue={profile?.weight || ''} 
            required 
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="age">Tuổi</Label>
          <Input 
            id="age" 
            name="age" 
            type="number" 
            placeholder="25" 
            defaultValue={profile?.age || ''} 
            required 
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="gender">Giới tính</Label>
          <Select name="gender" defaultValue={profile?.gender || 'male'}>
            <SelectTrigger>
              <SelectValue placeholder="Chọn giới tính" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Nam</SelectItem>
              <SelectItem value="female">Nữ</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="activityLevel">Mức độ vận động</Label>
        <Select name="activityLevel" defaultValue={profile?.activity_level || 'sedentary'}>
          <SelectTrigger>
            <SelectValue placeholder="Chọn mức độ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="sedentary">Ít vận động (Làm văn phòng)</SelectItem>
            <SelectItem value="light">Nhẹ (Tập 1-3 ngày/tuần)</SelectItem>
            <SelectItem value="moderate">Vừa (Tập 3-5 ngày/tuần)</SelectItem>
            <SelectItem value="active">Năng động (Tập 6-7 ngày/tuần)</SelectItem>
            <SelectItem value="very_active">Rất năng động (VĐV, lao động nặng)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="goal">Mục tiêu</Label>
        <Select name="goal" defaultValue={profile?.goal || 'maintain'}>
          <SelectTrigger>
            <SelectValue placeholder="Chọn mục tiêu" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="lose">Giảm cân</SelectItem>
            <SelectItem value="maintain">Giữ cân</SelectItem>
            <SelectItem value="gain">Tăng cân/Tăng cơ</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Lưu thay đổi
      </Button>
    </form>
  )
}
