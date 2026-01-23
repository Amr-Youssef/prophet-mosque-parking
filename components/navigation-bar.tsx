"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, MapPin, BarChart3, Settings, Bell, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/", icon: Home, label: "الرئيسية" },
  { href: "/recommendations", icon: MapPin, label: "التوصيات" },
  { href: "/stats", icon: TrendingUp, label: "الإحصائيات" },
  { href: "/admin", icon: BarChart3, label: "التحكم" },
  { href: "/notifications", icon: Bell, label: "الإشعارات" },
]

export function NavigationBar() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t shadow-lg pb-[env(safe-area-inset-bottom)]">
      <div className="flex justify-around items-center h-14 sm:h-16 max-w-screen-xl mx-auto px-2 sm:px-4">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 sm:gap-1 flex-1 h-full transition-colors",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="text-[10px] sm:text-xs font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
