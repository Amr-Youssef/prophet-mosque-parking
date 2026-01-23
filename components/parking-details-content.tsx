"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { ParkingArea, ParkingHistory } from "@/lib/types"
import { getOccupancyColor, getOccupancyStatus, getAvailableSpaces, getLoadPercentage, getArabicUnitCode, getArabicLevel } from "@/lib/types"
import { MapPin, Navigation, Clock, AlertCircle, Lightbulb, BarChart3, Activity } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface ParkingDetailsContentProps {
  parkingArea: ParkingArea
  history: ParkingHistory[]
}

export function ParkingDetailsContent({ parkingArea, history }: ParkingDetailsContentProps) {
  const loadPercentage = getLoadPercentage(parkingArea)
  const colorClass = getOccupancyColor(loadPercentage)
  const status = getOccupancyStatus(loadPercentage)
  const availableSpaces = getAvailableSpaces(parkingArea)
  const latitudeValue =
    typeof parkingArea.latitude === "string" ? Number(parkingArea.latitude) : parkingArea.latitude
  const longitudeValue =
    typeof parkingArea.longitude === "string" ? Number(parkingArea.longitude) : parkingArea.longitude

  const statusText = {
    available: "متاح",
    moderate: "متوسط الازدحام",
    full: "ممتلئ",
  }

  // Prepare chart data
  const chartData = history
    .slice(0, 12)
    .reverse()
    .map((record) => ({
      time: new Date(record.recorded_at).toLocaleTimeString("ar-SA", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      occupancy: Number.parseFloat(record.occupancy_percentage.toString()),
    }))

  // Smart tips based on occupancy
  const getSmartTips = () => {
    if (loadPercentage < 50) {
      return [
        "الموقف متاح بشكل جيد حالياً",
        "وقت مثالي للوصول والحصول على موقف قريب",
        "متوسط وقت الانتظار: أقل من دقيقة",
      ]
    } else if (loadPercentage < 80) {
      return [
        "الموقف في حالة ازدحام متوسط",
        "يُنصح بالتوجه للمواقف البعيدة قليلاً",
        "متوسط وقت الانتظار: 2-3 دقائق",
      ]
    } else {
      return [
        "الموقف شبه ممتلئ - يُنصح بالبحث عن بديل",
        "جرب المواقف المجاورة أو المستوى الآخر",
        "متوسط وقت الانتظار: 5-10 دقائق",
      ]
    }
  }

  const smartTips = getSmartTips()

  return (
    <div className="space-y-6">
      {/* Status Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            الحالة الحالية
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <span className="text-sm font-medium">حالة الموقف:</span>
            <span className={`px-4 py-2 rounded-full text-sm font-semibold text-white ${colorClass}`}>
              {statusText[status]}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-card border rounded-lg text-center">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400">{availableSpaces}</div>
              <div className="text-xs text-muted-foreground mt-1">مواقف متاحة الآن</div>
            </div>
            <div className="p-4 bg-card border rounded-lg text-center">
              <div className="text-3xl font-bold text-red-600 dark:text-red-400">{parkingArea.occupied_spaces}</div>
              <div className="text-xs text-muted-foreground mt-1">مواقف مشغولة</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>نسبة الإشغال</span>
              <span className="font-semibold">{Math.round(loadPercentage)}%</span>
            </div>
            <div className="w-full bg-secondary rounded-full h-4 overflow-hidden">
              <div
                className={`h-full ${colorClass} transition-all duration-300`}
                style={{ width: `${loadPercentage}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Occupancy Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            تحليل الإشغال (آخر 12 ساعة)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" style={{ fontSize: "12px" }} />
                <YAxis style={{ fontSize: "12px" }} />
                <Tooltip />
                <Line type="monotone" dataKey="occupancy" stroke="hsl(var(--primary))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Time Predictions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            التوقعات الزمنية
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <span className="text-sm">الوقت المتوقع للوصول</span>
            <span className="font-semibold">5-8 دقائق</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <span className="text-sm">احتمالية إيجاد موقف</span>
            <span className="font-semibold">
              {loadPercentage < 70
                ? "عالية (85%)"
                : loadPercentage < 90
                  ? "متوسطة (60%)"
                  : "منخفضة (30%)"}
            </span>
          </div>
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <span className="text-sm">أفضل وقت للزيارة</span>
            <span className="font-semibold">بعد صلاة الفجر</span>
          </div>
        </CardContent>
      </Card>

      {/* Smart Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            نصائح ذكية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {smartTips.map((tip, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-primary/5 rounded-lg">
                <AlertCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-sm">{tip}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <Button className="w-full" size="lg">
          <Navigation className="ml-2 h-5 w-5" />
          التنقل إلى الموقف
        </Button>
        <Button variant="outline" className="w-full bg-transparent" size="lg">
          <MapPin className="ml-2 h-5 w-5" />
          عرض على الخريطة
        </Button>
      </div>

      {/* Location Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-semibold">الموقع</div>
              <div className="text-sm text-muted-foreground">
                طابق {getArabicLevel(parkingArea.level)} - موقف رقم {parkingArea.area_number} ({getArabicUnitCode(parkingArea.unit_code)})
              </div>
              <div className="text-xs text-muted-foreground">الاتجاه: {parkingArea.direction_ar}</div>
              {latitudeValue && longitudeValue && (
                <div className="text-xs text-muted-foreground">
                  {latitudeValue.toFixed(6)}, {longitudeValue.toFixed(6)}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
