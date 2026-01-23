import { createClient } from "@/lib/supabase/server"
import { StatsContent } from "@/components/stats-content"
import { NavigationBar } from "@/components/navigation-bar"

export default async function StatsPage() {
  const supabase = await createClient()
  const { data: parkingAreas } = await supabase.from("parking_areas").select("*").order("area_number")

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="sticky top-0 z-40 bg-card border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-xl font-bold">📊 الإحصائيات والتحليلات</h1>
          <p className="text-sm text-muted-foreground">تحليل شامل لحالة المواقف</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <StatsContent parkingAreas={parkingAreas || []} />
      </main>

      <NavigationBar />
    </div>
  )
}
