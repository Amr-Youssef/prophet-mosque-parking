import { createClient } from "@/lib/supabase/server"
import { NavigationBar } from "@/components/navigation-bar"
import { SettingsContent } from "@/components/settings-content"
import { SettingsIcon } from "lucide-react"

export default async function SettingsPage() {
  const supabase = await createClient()

  // Fetch user settings (for demo, we'll use the first record or create default)
  const { data: settings } = await supabase.from("user_settings").select("*").limit(1).single()

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <SettingsIcon className="h-6 w-6 text-primary" />
            <div>
              <h1 className="text-lg font-bold">الإعدادات</h1>
              <p className="text-xs text-muted-foreground">تخصيص تجربتك</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <SettingsContent initialSettings={settings} />
      </main>

      {/* Navigation Bar */}
      <NavigationBar />
    </div>
  )
}
