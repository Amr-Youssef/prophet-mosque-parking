import { createClient } from "@/lib/supabase/server"
import { AdminDashboardContent } from "@/components/admin-dashboard-content"
import { Shield } from "lucide-react"

// Cache data for 30 seconds
export const revalidate = 30

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  // Calculate date ranges
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  const oneDayAgo = new Date()
  oneDayAgo.setDate(oneDayAgo.getDate() - 1)

  // Fetch all data in parallel
  const [areasResult, weeklyResult, dailyResult, notificationsResult] = await Promise.all([
    supabase.from("parking_areas").select("*").order("area_number"),
    supabase.from("parking_history").select("*").gte("recorded_at", sevenDaysAgo.toISOString()).order("recorded_at", { ascending: true }),
    supabase.from("parking_history").select("*").gte("recorded_at", oneDayAgo.toISOString()).order("recorded_at", { ascending: true }),
    supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(5)
  ])

  const parkingAreas = areasResult.data
  const weeklyHistory = weeklyResult.data
  const dailyHistory = dailyResult.data
  const notifications = notificationsResult.data

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Shield className="h-6 w-6 text-primary" />
            <div>
              <h1 className="text-lg font-bold">لوحة التحكم الإدارية</h1>
              <p className="text-xs text-muted-foreground">إحصائيات وتحليلات شاملة</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <AdminDashboardContent
          parkingAreas={parkingAreas || []}
          dailyHistory={dailyHistory || []}
          weeklyHistory={weeklyHistory || []}
          notifications={notifications || []}
        />
      </main>
    </div>
  )
}
