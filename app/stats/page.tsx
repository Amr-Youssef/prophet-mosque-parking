import { createClient } from "@/lib/supabase/server"
import { StatsContent } from "@/components/stats-content"
import { BarChart3 } from "lucide-react"

// Cache data for 30 seconds
export const revalidate = 30

export default async function StatsPage() {
  const supabase = await createClient()
  const { data: parkingAreas } = await supabase.from("parking_areas").select("*").order("area_number")

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="sticky top-0 z-40 bg-card border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <BarChart3 className="h-6 w-6 text-primary" />
            <div>
              <h1 className="text-lg font-bold">الإحصائيات والتحليلات</h1>
              <p className="text-xs text-muted-foreground">تحليل شامل لحالة المواقف</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <StatsContent parkingAreas={parkingAreas || []} />
      </main>
    </div>
  )
}
