"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Minus, MapPin, Users, Clock, Activity, Radio } from "lucide-react"
import type { ParkingArea } from "@/lib/types"
import { getLoadPercentage, getAvailableSpaces, getArabicUnitCode, getArabicLevel } from "@/lib/types"
import { useRealtimeParkingAreas } from "@/hooks/use-realtime-parking"

interface StatsContentProps {
  parkingAreas: ParkingArea[]
}

export function StatsContent({ parkingAreas: initialAreas }: StatsContentProps) {
  const parkingAreas = useRealtimeParkingAreas(initialAreas)
  const [stats, setStats] = useState({
    totalCapacity: 0,
    totalOccupied: 0,
    totalAvailable: 0,
    averageOccupancy: 0,
    highestOccupancy: { area: "", percentage: 0 },
    lowestOccupancy: { area: "", percentage: 100 },
    byDirection: {} as Record<string, any>,
    byLevel: {} as Record<string, any>,
  })

  useEffect(() => {
    if (!parkingAreas || parkingAreas.length === 0) return

    const totalCapacity = parkingAreas.reduce((sum, area) => sum + area.total_spaces, 0)
    const totalOccupied = parkingAreas.reduce((sum, area) => sum + area.occupied_spaces, 0)
    const totalAvailable = parkingAreas.reduce((sum, area) => sum + getAvailableSpaces(area), 0)

    const areasWithLoad = parkingAreas.map(area => ({
      ...area,
      load: getLoadPercentage(area)
    }))

    const averageOccupancy = areasWithLoad.reduce((sum, area) => sum + area.load, 0) / parkingAreas.length

    const highestArea = areasWithLoad.reduce((max, area) => area.load > max.load ? area : max, areasWithLoad[0])
    const lowestArea = areasWithLoad.reduce((min, area) => area.load < min.load ? area : min, areasWithLoad[0])

    // احصائيات حسب الاتجاه
    const byDirection: Record<string, any> = {}
    const directions = ['north', 'south', 'east', 'west']
    directions.forEach(dir => {
      const dirAreas = parkingAreas.filter(a => a.direction === dir)
      if (dirAreas.length > 0) {
        const dirCapacity = dirAreas.reduce((s, a) => s + a.total_spaces, 0)
        const dirOccupied = dirAreas.reduce((s, a) => s + a.occupied_spaces, 0)
        const dirAvailable = dirAreas.reduce((s, a) => s + getAvailableSpaces(a), 0)
        byDirection[dir] = {
          label: dirAreas[0].direction_ar,
          count: dirAreas.length,
          capacity: dirCapacity,
          occupied: dirOccupied,
          available: dirAvailable,
          load: (dirOccupied / dirCapacity * 100).toFixed(1)
        }
      }
    })

    // احصائيات حسب المستوى
    const byLevel: Record<string, any> = {}
    ;['A', 'B'].forEach(level => {
      const levelAreas = parkingAreas.filter(a => a.level === level)
      const levelCapacity = levelAreas.reduce((s, a) => s + a.total_spaces, 0)
      const levelOccupied = levelAreas.reduce((s, a) => s + a.occupied_spaces, 0)
      const levelAvailable = levelAreas.reduce((s, a) => s + getAvailableSpaces(a), 0)
      byLevel[level] = {
        count: levelAreas.length,
        capacity: levelCapacity,
        occupied: levelOccupied,
        available: levelAvailable,
        load: (levelOccupied / levelCapacity * 100).toFixed(1)
      }
    })

    setStats({
      totalCapacity,
      totalOccupied,
      totalAvailable,
      averageOccupancy,
      highestOccupancy: { area: getArabicUnitCode(highestArea.unit_code), percentage: highestArea.load },
      lowestOccupancy: { area: getArabicUnitCode(lowestArea.unit_code), percentage: lowestArea.load },
      byDirection,
      byLevel,
    })
  }, [parkingAreas])

  return (
    <div className="space-y-6">
      {/* Real-time Indicator */}
      <div className="flex items-center justify-center gap-2 p-3 bg-green-50 dark:bg-green-900 rounded-lg border border-green-200 dark:border-green-800">
        <Radio className="h-4 w-4 text-green-600 animate-pulse" />
        <span className="text-sm font-medium text-green-700 dark:text-green-300">
          🔴 الإحصائيات تتحدث لحظياً • Live Statistics
        </span>
      </div>

      {/* ملخص عام */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 rounded-full bg-secondary flex items-center justify-center">
                 <MapPin className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
              </div>
              <div className="text-2xl sm:text-3xl font-bold">{stats.totalCapacity.toLocaleString()}</div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-1">إجمالي السعة</div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 rounded-full bg-red-100 flex items-center justify-center">
                 <Users className="h-5 w-5 sm:h-6 sm:w-6 text-red-600" />
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-red-600">{stats.totalOccupied.toLocaleString()}</div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-1">مشغول حالياً</div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 rounded-full bg-emerald-100 flex items-center justify-center">
                 <Activity className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-600" />
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-emerald-600">{stats.totalAvailable.toLocaleString()}</div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-1">متاح الآن</div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
           <CardContent className="pt-6">
            <div className="text-center">
               <div className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 rounded-full bg-blue-100 flex items-center justify-center">
                 <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
               </div>
               <div className="text-2xl sm:text-3xl font-bold text-blue-600">{stats.averageOccupancy.toFixed(0)}%</div>
               <div className="text-xs sm:text-sm text-muted-foreground mt-1">نسبة الإشغال العامة</div>
            </div>
           </CardContent>
        </Card>
      </div>

      {/* متوسط الإشغال */}
      <Card className="overflow-hidden">
        <CardHeader className="bg-muted">
          <CardTitle className="text-lg">نظرة عامة على الإشغال</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse">
            <div className="text-center p-4">
              <div className="text-5xl font-bold text-primary mb-2 tracking-tight">
                {stats.averageOccupancy.toFixed(1)}%
              </div>
              <div className="text-sm font-medium text-muted-foreground">متوسط الإشغال الكلي</div>
              <div className="mt-4 h-2 w-full bg-secondary rounded-full overflow-hidden">
                 <div className="h-full bg-primary" style={{width: `${stats.averageOccupancy}%`}} />
              </div>
            </div>

            <div className="text-center p-4">
              <div className="flex flex-col items-center justify-center">
                 <div className="mb-2 p-2 bg-red-100 rounded-full">
                    <TrendingUp className="h-6 w-6 text-red-600" />
                 </div>
                 <div className="text-sm text-muted-foreground mb-1">أعلى منطقة إشغالاً</div>
                 <div className="text-3xl font-bold text-foreground">{stats.highestOccupancy.percentage.toFixed(1)}%</div>
                 <Badge variant="destructive" className="mt-2 text-base px-4 py-1">
                   {stats.highestOccupancy.area}
                 </Badge>
              </div>
            </div>

            <div className="text-center p-4">
              <div className="flex flex-col items-center justify-center">
                 <div className="mb-2 p-2 bg-emerald-100 rounded-full">
                    <TrendingDown className="h-6 w-6 text-emerald-600" />
                 </div>
                 <div className="text-sm text-muted-foreground mb-1">أقل منطقة إشغالاً</div>
                 <div className="text-3xl font-bold text-foreground">{stats.lowestOccupancy.percentage.toFixed(1)}%</div>
                 <Badge className="mt-2 bg-emerald-600 hover:bg-emerald-700 text-base px-4 py-1">
                   {stats.lowestOccupancy.area}
                 </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* احصائيات حسب الاتجاه */}
      <div className="grid lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader className="bg-muted border-b">
          <CardTitle className="text-lg">التوزيع حسب الاتجاهات</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse">
            {Object.entries(stats.byDirection).map(([dir, data]: [string, any], index) => (
              <div key={dir} className={`p-4 sm:p-6 ${index < 2 ? 'sm:border-b' : ''} hover:bg-muted transition-colors`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center text-primary font-bold">
                       {data.label.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-base">{data.label}</div>
                      <div className="text-xs text-muted-foreground">{data.count} وحدة</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-xl font-bold ${Number(data.load) > 90 ? 'text-red-600' : 'text-primary'}`}>{data.load}%</div>
                  </div>
                </div>
                
                <div className="h-2 w-full bg-secondary rounded-full mb-4 overflow-hidden">
                   <div 
                     className={`h-full rounded-full ${Number(data.load) > 90 ? 'bg-red-500' : 'bg-primary'}`} 
                     style={{width: `${data.load}%`}} 
                   />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="flex justify-between items-center p-2 bg-emerald-50 dark:bg-emerald-900 rounded border border-emerald-100 dark:border-emerald-800">
                    <span className="text-emerald-700 dark:text-emerald-400">متاح</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">{data.available}</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-red-50 dark:bg-red-900 rounded border border-red-100 dark:border-red-800">
                    <span className="text-red-700 dark:text-red-400">مشغول</span>
                    <span className="font-bold text-red-700 dark:text-red-400">{data.occupied}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* احصائيات حسب المستوى */}
      <Card>
        <CardHeader className="bg-muted border-b">
          <CardTitle className="text-lg">التوزيع حسب الطوابق</CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
            {Object.entries(stats.byLevel).map(([level, data]: [string, any]) => (
              <div key={level} className="relative">
                <div className="flex items-end justify-between mb-2">
                  <div>
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                      طابق {getArabicLevel(level)}
                    </h3>
                    <p className="text-sm text-muted-foreground mr-4 mt-1">
                      {data.count} وحدة • {data.capacity.toLocaleString()} موقف
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold font-mono">{data.load}%</span>
                    <span className="text-xs text-muted-foreground block">نسبة الإشغال</span>
                  </div>
                </div>
                
                <div className="w-full bg-secondary rounded-full h-4 overflow-hidden mb-3">
                    <div 
                      className={`h-full rounded-full transition-all ${Number(data.load) > 85 ? 'bg-gradient-to-l from-red-500 to-orange-500' : 'bg-gradient-to-l from-emerald-500 to-teal-500'}`}
                      style={{ width: `${data.load}%` }}
                    />
                </div>
                
                <div className="flex gap-4 text-sm px-1">
                   <div className="flex items-center gap-1.5 text-emerald-600">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span className="font-bold">{data.available}</span> متاح
                   </div>
                   <div className="flex items-center gap-1.5 text-red-600">
                      <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
                      <span className="font-bold">{data.occupied}</span> مشغول
                   </div>
                </div>
              </div>
            ))}
        </CardContent>
      </Card>
      </div>
    </div>
  )
}
