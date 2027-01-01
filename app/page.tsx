import { createClient } from "@/lib/supabase/server"
import { ParkingMapClient } from "@/components/parking-map-client"
import { CurrentTime } from "@/components/current-time"
import Image from "next/image"
import Link from "next/link"
import { AlertCircle, ArrowLeft, MapPin } from "lucide-react"

// Cache data for 30 seconds
export const revalidate = 30

export default async function HomePage() {
  // Check if Supabase credentials are configured
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  const isConfigured = 
    supabaseUrl && 
    supabaseKey && 
    supabaseUrl !== 'your_supabase_project_url' &&
    supabaseUrl !== 'https://placeholder.supabase.co' &&
    supabaseKey !== 'your_supabase_anon_key'

  let parkingAreas = []
  let entrances = []

  if (isConfigured) {
    try {
      const supabase = await createClient()
      
      // Fetch parking areas
      const { data: areas } = await supabase.from("parking_areas").select("*").order("area_number")
      parkingAreas = areas || []

      // Fetch entrances
      const { data: ents } = await supabase.from("entrances").select("*").order("entrance_number")
      entrances = ents || []
    } catch (error) {
      console.error('Supabase connection error:', error)
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f6f2] pb-24 text-[#18372f]">
      <header className="border-b border-[#dce4df] bg-white">
        <div className="mx-auto flex max-w-[1540px] items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <Image src="/images/company-logo.svg" alt="شعار المنصة" width={48} height={48} className="h-11 w-auto" />
            <div className="border-r border-[#e0e7e1] pr-3">
              <p className="font-bold text-[#173f35]">مواقف المسجد النبوي</p>
              <p className="text-xs text-slate-500">دليل المواقف</p>
            </div>
          </div>
          <CurrentTime />
        </div>
      </header>
      <main className="mx-auto max-w-[1540px] px-3 py-5 sm:px-8 sm:py-7">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-[#497563]"><MapPin size={15} /> المدينة المنورة</p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-[32px]">دليلك إلى المواقف</h1>
          </div>
          <Link href="/recommendations" className="hidden items-center gap-2 rounded-xl border border-[#c7d9cf] bg-white px-4 py-2.5 text-sm font-bold text-[#147d64] hover:bg-[#eaf5ee] sm:flex">اعثر على موقف مناسب <ArrowLeft size={17}/></Link>
        </div>
        {!isConfigured && (
          <div role="status" className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <AlertCircle className="size-5 shrink-0" /> قاعدة البيانات غير متصلة؛ لا يمكن عرض بيانات الإشغال. أعد ضبط إعدادات Supabase.
          </div>
        )}
        <ParkingMapClient parkingAreas={parkingAreas} entrances={entrances} />
      </main>
    </div>
  )
}
