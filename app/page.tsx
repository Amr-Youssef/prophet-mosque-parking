import { createClient } from "@/lib/supabase/server"
import { ParkingMapClient } from "@/components/parking-map-client"
import { CurrentTime } from "@/components/current-time"
import Image from "next/image"
import { AlertCircle, Link2, FileText } from "lucide-react"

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
    <div className="min-h-screen bg-background pb-16 sm:pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b shadow-sm">
        <div className="container mx-auto px-3 sm:px-4 py-2.5 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <Image 
                src="/images/company-logo.svg" 
                alt="شعار الشركة" 
                width={56} 
                height={56} 
                className="h-10 sm:h-14 w-auto" 
              />
            </div>
            <CurrentTime />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {!isConfigured && (
          <div className="mb-4 sm:mb-6 rounded-lg border-2 border-amber-500 bg-amber-50 dark:bg-amber-900 p-4 sm:p-6">
            <div className="flex items-start gap-3 sm:gap-4">
              <AlertCircle className="h-5 w-5 sm:h-6 sm:w-6 text-amber-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="text-base sm:text-lg font-bold text-amber-900 dark:text-amber-100 mb-2 flex items-center gap-2">
                  <Link2 className="h-4 w-4 sm:h-5 sm:w-5" />
                  المشروع غير متصل بقاعدة البيانات
                </h3>
                <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-200 mb-3 sm:mb-4">
                  لعرض البيانات الحقيقية، تحتاج إلى ربط المشروع بـ Supabase:
                </p>
                <ol className="text-xs sm:text-sm text-amber-800 dark:text-amber-200 space-y-2 mr-4">
                  <li className="list-decimal">
                    افتح <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="underline font-semibold">لوحة تحكم Supabase</a> وأنشئ مشروع جديد
                  </li>
                  <li className="list-decimal">
                    من <strong>Settings → API</strong>، انسخ Project URL و anon key
                  </li>
                  <li className="list-decimal">
                    ضعهم في ملف <code className="bg-amber-100 dark:bg-amber-900 px-2 py-1 rounded text-[11px]">.env.local</code>
                  </li>
                  <li className="list-decimal">
                    شغّل سكريبت قاعدة البيانات من <code className="bg-amber-100 dark:bg-amber-900 px-2 py-1 rounded text-[11px]">scripts/001_create_parking_tables.sql</code>
                  </li>
                  <li className="list-decimal">
                    أعد تشغيل المشروع
                  </li>
                </ol>
                <p className="text-[11px] sm:text-xs text-amber-700 dark:text-amber-300 mt-3 sm:mt-4 flex items-center gap-1">
                  <FileText className="h-3 w-3 sm:h-4 sm:w-4" />
                  للتفاصيل الكاملة، راجع ملف <strong>DATABASE_SETUP.md</strong> أو <strong>QUICKSTART.md</strong>
                </p>
              </div>
            </div>
          </div>
        )}
        
        <ParkingMapClient parkingAreas={parkingAreas || []} entrances={entrances || []} />
      </main>
    </div>
  )
}
