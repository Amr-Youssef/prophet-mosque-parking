import { createClient } from "@/lib/supabase/server"
import { NavigationBar } from "@/components/navigation-bar"
import { AdminDashboardContent } from "@/components/admin-dashboard-content"
import { Shield } from "lucide-react"

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  // Fetch all parking areas
  const { data: parkingAreas } = await supabase.from("parking_areas").select("*").order("area_number")

  // Fetch parking history for the last 7 days
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const { data: weeklyHistory } = await supabase
    .from("parking_history")
    .select("*")
    .gte("recorded_at", sevenDaysAgo.toISOString())
    .order("recorded_at", { ascending: true })

  // Fetch parking history for the last 24 hours
  const oneDayAgo = new Date()
  oneDayAgo.setDate(oneDayAgo.getDate() - 1)

  const { data: dailyHistory } = await supabase
    .from("parking_history")
    .select("*")
    .gte("recorded_at", oneDayAgo.toISOString())
    .order("recorded_at", { ascending: true })

  // Fetch recent notifications
  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5)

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

      {/* Navigation Bar */}
      <NavigationBar />
    </div>
  )
}
