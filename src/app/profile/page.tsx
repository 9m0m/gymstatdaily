import { createClient } from '@/utils/supabase/server'
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { redirect } from 'next/navigation'
import { LogOut, User, ArrowLeft } from "lucide-react"
import Link from 'next/link'
import { ProfileForm } from '@/components/profile/profile-form'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const signOut = async () => {
    'use server'
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <div className="container max-w-md mx-auto p-4 pb-24 space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <Link href="/">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-xl font-bold">Hồ sơ</h1>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-8 w-8 text-primary" />
          </div>
          <div>
            <CardTitle>{profile?.username || 'Người dùng'}</CardTitle>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4 text-center">
                <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs text-muted-foreground">Chiều cao</p>
                    <p className="text-xl font-bold">{profile?.height ? `${profile.height} cm` : '--'}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs text-muted-foreground">Cân nặng</p>
                    <p className="text-xl font-bold">{profile?.weight ? `${profile.weight} kg` : '--'}</p>
                </div>
            </div>

            <div className="border-t pt-4">
                <h3 className="font-semibold mb-4">Cập nhật thông tin</h3>
                <ProfileForm profile={profile} />
            </div>
        </CardContent>
      </Card>

      <form action={signOut}>
        <Button variant="destructive" className="w-full">
          <LogOut className="mr-2 h-4 w-4" /> Đăng xuất
        </Button>
      </form>
    </div>
  )
}
