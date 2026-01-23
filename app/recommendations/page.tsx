import { createClient } from "@/lib/supabase/server"
import { NavigationBar } from "@/components/navigation-bar"
import { RecommendationsContent } from "@/components/recommendations-content"
import { Sparkles } from "lucide-react"

export default async function RecommendationsPage() {
  const supabase = await createClient()

  // Fetch all parking areas
  const { data: parkingAreas } = await supabase.from("parking_areas").select("*").order("area_number")

  // Fetch all entrances
  const { data: entrances } = await supabase.from("entrances").select("*").order("entrance_number")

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

      {/* Navigation Bar */}
      <NavigationBar />
    </div>
  )
}
