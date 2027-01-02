import { createClient } from "@/lib/supabase/server"
import { ParkingMapClient } from "@/components/parking-map-client"
import type { ParkingArea } from "@/lib/types"

export const revalidate = 30

export default async function HomePage() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  let parkingAreas: ParkingArea[] = []
  let failed = true

  if (url && key && !url.includes("placeholder") && url !== "your_supabase_project_url" && key !== "your_supabase_anon_key") {
    try {
      const supabase = await createClient()
      const { data, error } = await supabase.from("parking_areas").select("*").order("area_number")
      if (error) throw error
      parkingAreas = data ?? []
      failed = false
    } catch (error) {
      console.error("Unable to load parking areas", error)
    }
  }

  return (
    <main>
      {failed && (
        <div role="status" className="bg-amber-50 p-3 text-center text-sm text-amber-900">
          تعذّر تحميل بيانات الإشغال. يمكنك تصفّح مخطط الطابقين.
        </div>
      )}
      <ParkingMapClient parkingAreas={parkingAreas} />
    </main>
  )
}
