import { createClient } from "@/lib/supabase/server"
import { RecommendationsContent } from "@/components/recommendations-content"
import { Sparkles } from "lucide-react"

// Cache data for 30 seconds
export const revalidate = 30

export default async function RecommendationsPage() {
  const supabase = await createClient()

  // Fetch parking areas and entrances in parallel
  const [areasResult, entrancesResult] = await Promise.all([
    supabase.from("parking_areas").select("*").order("area_number"),
    supabase.from("entrances").select("*").order("entrance_number")
  ])
  
  const parkingAreas = areasResult.data
  const entrances = entrancesResult.data

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-6 w-6 text-primary" />
            <div>
              <h1 className="text-lg font-bold">التوصيات الذكية</h1>
              <p className="text-xs text-muted-foreground">أفضل الخيارات المتاحة لك الآن</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <RecommendationsContent parkingAreas={parkingAreas || []} entrances={entrances || []} />
      </main>
    </div>
  )
}
