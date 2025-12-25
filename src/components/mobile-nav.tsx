'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Dumbbell, PlusCircle, Utensils, User } from 'lucide-react'
import { cn } from '@/lib/utils'

export function MobileNav() {
  const pathname = usePathname()

  const navItems = [
    { href: '/', icon: Home, label: 'Trang chủ' },
    { href: '/exercises', icon: Dumbbell, label: 'Bài tập' },
    { href: '/workout/start', icon: PlusCircle, label: 'Tập luyện', isPrimary: true },
    { href: '/nutrition', icon: Utensils, label: 'Dinh dưỡng' },
    { href: '/profile', icon: User, label: 'Hồ sơ' },
  ]

  // Don't show nav on login page
  if (pathname === '/login') return null

  return (
    <div className="fixed bottom-0 left-0 right-0 border-t bg-background pb-safe">
      <div className="flex h-16 items-center justify-around px-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors",
                isActive ? "text-primary" : "text-muted-foreground hover:text-primary",
                item.isPrimary && "relative -top-5"
              )}
            >
              {item.isPrimary ? (
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-background">
                  <item.icon className="h-7 w-7" />
                </div>
              ) : (
                <item.icon className="h-6 w-6" />
              )}
              <span className={cn(item.isPrimary && "mt-1")}>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
