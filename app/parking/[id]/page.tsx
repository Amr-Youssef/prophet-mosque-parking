import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { NavigationBar } from "@/components/navigation-bar"
import { ParkingDetailsContent } from "@/components/parking-details-content"
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function ParkingDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch parking area by number
  const { data: parkingArea } = await supabase
    .from("parking_areas")
    .select("*")
    .eq("area_number", Number.parseInt(id))
    .single()

  if (!parkingArea) {
    notFound()
  }

  // Fetch recent history for this parking area
  const { data: history } = await supabase
    .from("parking_history")
    .select("*")
    .eq("parking_area_id", parkingArea.id)
    .order("recorded_at", { ascending: false })
    .limit(24)

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/">
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            <div>
              <h1 className="text-lg font-bold">موقف رقم {parkingArea.area_number}</h1>
              <p className="text-xs text-muted-foreground">مستوى {parkingArea.level}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <ParkingDetailsContent parkingArea={parkingArea} history={history || []} />
      </main>

      {/* Navigation Bar */}
      <NavigationBar />
    </div>
  )
}
