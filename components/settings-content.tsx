"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import type { UserSettings } from "@/lib/types"
import { Globe, Bell, Map, Volume2, Save, CheckCircle2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface SettingsContentProps {
  initialSettings: UserSettings | null
}

export function SettingsContent({ initialSettings }: SettingsContentProps) {
  const [settings, setSettings] = useState<UserSettings>(
    initialSettings || {
      id: "",
      language: "ar",
      notifications_enabled: true,
      high_occupancy_alerts: true,
      map_type: "standard",
      notification_sensitivity: "medium",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  )
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    setSaved(false)

    const supabase = createClient()

    try {
      if (settings.id) {
        // Update existing settings
        const { error } = await supabase.from("user_settings").update(settings).eq("id", settings.id)
        if (error) {
          console.error("Error saving settings:", error)
          return
        }
      } else {
        // Insert new settings
        const { data, error } = await supabase.from("user_settings").insert(settings).select().single()
        if (error) {
          console.error("Error saving settings:", error)
          return
        }
        if (data) {
          setSettings(data)
        }
      }

      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (error) {
      console.error("Error saving settings:", error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Language Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            اللغة
          </CardTitle>
          <CardDescription>اختر لغة التطبيق المفضلة</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={settings.language}
            onValueChange={(value: "ar" | "en") => setSettings({ ...settings, language: value })}
          >
            <div className="flex items-center space-x-2 space-x-reverse p-3 border rounded-lg">
              <RadioGroupItem value="ar" id="ar" />
              <Label htmlFor="ar" className="flex-1 cursor-pointer">
                العربية
              </Label>
            </div>
            <div className="flex items-center space-x-2 space-x-reverse p-3 border rounded-lg">
              <RadioGroupItem value="en" id="en" />
              <Label htmlFor="en" className="flex-1 cursor-pointer">
                English
              </Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            الإشعارات
          </CardTitle>
          <CardDescription>إدارة تفضيلات الإشعارات</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div className="space-y-0.5">
              <Label htmlFor="notifications">تفعيل الإشعارات</Label>
              <p className="text-sm text-muted-foreground">استقبال إشعارات حول حالة المواقف</p>
            </div>
            <Switch
              id="notifications"
              checked={settings.notifications_enabled}
              onCheckedChange={(checked) => setSettings({ ...settings, notifications_enabled: checked })}
            />
          </div>

          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div className="space-y-0.5">
              <Label htmlFor="high-occupancy">تنبيهات الإشغال العالي</Label>
              <p className="text-sm text-muted-foreground">إشعار عندما يكون الموقف شبه ممتلئ</p>
            </div>
            <Switch
              id="high-occupancy"
              checked={settings.high_occupancy_alerts}
              onCheckedChange={(checked) => setSettings({ ...settings, high_occupancy_alerts: checked })}
              disabled={!settings.notifications_enabled}
            />
          </div>
        </CardContent>
      </Card>

      {/* Notification Sensitivity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="h-5 w-5 text-primary" />
            حساسية الإشعارات
          </CardTitle>
          <CardDescription>تحديد عدد الإشعارات التي تتلقاها</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={settings.notification_sensitivity}
            onValueChange={(value: "low" | "medium" | "high") =>
              setSettings({ ...settings, notification_sensitivity: value })
            }
            disabled={!settings.notifications_enabled}
          >
            <div className="flex items-center space-x-2 space-x-reverse p-3 border rounded-lg">
              <RadioGroupItem value="low" id="low" />
              <Label htmlFor="low" className="flex-1 cursor-pointer">
                <div>منخفضة</div>
                <div className="text-xs text-muted-foreground">إشعارات مهمة فقط</div>
              </Label>
            </div>
            <div className="flex items-center space-x-2 space-x-reverse p-3 border rounded-lg">
              <RadioGroupItem value="medium" id="medium" />
              <Label htmlFor="medium" className="flex-1 cursor-pointer">
                <div>متوسطة</div>
                <div className="text-xs text-muted-foreground">توازن بين المعلومات والإزعاج</div>
              </Label>
            </div>
            <div className="flex items-center space-x-2 space-x-reverse p-3 border rounded-lg">
              <RadioGroupItem value="high" id="high" />
              <Label htmlFor="high" className="flex-1 cursor-pointer">
                <div>عالية</div>
                <div className="text-xs text-muted-foreground">جميع التحديثات والتنبيهات</div>
              </Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Map Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Map className="h-5 w-5 text-primary" />
            نوع الخريطة
          </CardTitle>
          <CardDescription>اختر نمط عرض الخريطة</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={settings.map_type}
            onValueChange={(value: "standard" | "satellite") => setSettings({ ...settings, map_type: value })}
          >
            <div className="flex items-center space-x-2 space-x-reverse p-3 border rounded-lg">
              <RadioGroupItem value="standard" id="standard" />
              <Label htmlFor="standard" className="flex-1 cursor-pointer">
                <div>قياسي</div>
                <div className="text-xs text-muted-foreground">خريطة تقليدية مع الشوارع</div>
              </Label>
            </div>
            <div className="flex items-center space-x-2 space-x-reverse p-3 border rounded-lg">
              <RadioGroupItem value="satellite" id="satellite" />
              <Label htmlFor="satellite" className="flex-1 cursor-pointer">
                <div>قمر صناعي</div>
                <div className="text-xs text-muted-foreground">صور جوية حقيقية</div>
              </Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Save Button */}
      <Button onClick={handleSave} disabled={saving} className="w-full" size="lg">
        {saving ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white ml-2" />
            جاري الحفظ...
          </>
        ) : saved ? (
          <>
            <CheckCircle2 className="ml-2 h-5 w-5" />
            تم الحفظ بنجاح
          </>
        ) : (
          <>
            <Save className="ml-2 h-5 w-5" />
            حفظ الإعدادات
          </>
        )}
      </Button>

      {/* App Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-2">
            <p className="text-sm font-semibold">نظام إدارة المواقف الذكي</p>
            <p className="text-xs text-muted-foreground">الإصدار 1.0.0</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
