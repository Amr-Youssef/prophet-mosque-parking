import { createClient } from "@/lib/supabase/server"
import { NavigationBar } from "@/components/navigation-bar"
import { NotificationsContent } from "@/components/notifications-content"
import { Bell } from "lucide-react"

export default async function NotificationsPage() {
  const supabase = await createClient()

  // Fetch all notifications
  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Bell className="h-6 w-6 text-primary" />
            <div>
              <h1 className="text-lg font-bold">الإشعارات</h1>
              <p className="text-xs text-muted-foreground">آخر التحديثات والتنبيهات</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <NotificationsContent notifications={notifications || []} />
      </main>

      {/* Navigation Bar */}
      <NavigationBar />
    </div>
  )
}
