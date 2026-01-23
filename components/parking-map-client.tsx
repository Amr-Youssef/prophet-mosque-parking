"use client"

import { useState } from "react"
import type { ParkingArea, Entrance } from "@/lib/types"
import { getParkingAreasByDirection, getDirectionLabel, getAvailableSpaces, getLoadPercentage, getArabicLevel } from "@/lib/types"
import { ParkingAreaCard } from "@/components/parking-area-card"
import { EntranceMarker } from "@/components/entrance-marker"
import { ParkingDetailsDialog } from "@/components/parking-details-dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { MapPin, Navigation, Compass, Radio } from "lucide-react"
import { useRealtimeParkingAreas } from "@/hooks/use-realtime-parking"

interface ParkingMapClientProps {
  parkingAreas: ParkingArea[]
  entrances: Entrance[]
}

export function ParkingMapClient({ parkingAreas: initialAreas, entrances }: ParkingMapClientProps) {
  const parkingAreas = useRealtimeParkingAreas(initialAreas)
  const [selectedArea, setSelectedArea] = useState<ParkingArea | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const levelAreas = parkingAreas.filter((area) => area.level === "A")
  const levelBreas = parkingAreas.filter((area) => area.level === "B")

  const handleAreaClick = (area: ParkingArea) => {
    setSelectedArea(area)
    setDialogOpen(true)
  }

  const totalAvailable = parkingAreas.reduce((sum, area) => sum + getAvailableSpaces(area), 0)
  const totalOccupied = parkingAreas.reduce((sum, area) => sum + area.occupied_spaces, 0)
  const totalSpaces = parkingAreas.reduce((sum, area) => sum + area.total_spaces, 0)
  const overallOccupancy = totalSpaces === 0 ? 0 : (totalOccupied / totalSpaces) * 100

  const renderParkingByDirection = (areas: ParkingArea[]) => {
    const directions = ["south", "west", "north", "east"]

    return (
      <div className="space-y-4 sm:space-y-6">
        {directions.map((direction) => {
          const directionAreas = getParkingAreasByDirection(areas, direction)
          if (directionAreas.length === 0) return null
          const localizedLabel = directionAreas[0].direction_ar || getDirectionLabel(direction)

          return (
            <div key={direction}>
              <div className="flex items-center gap-2 mb-2 sm:mb-3">
                <Compass className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" />
                <h3 className="font-semibold text-xs sm:text-sm">{localizedLabel}</h3>
                <Badge variant="secondary" className="text-[10px] sm:text-xs">
                  {directionAreas.length} مواقف
                </Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3">
                {directionAreas.map((area) => (
                  <ParkingAreaCard key={area.id} area={area} onClick={() => handleAreaClick(area)} />
                ))}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Real-time Indicator */}
      <div className="flex items-center justify-center gap-2 p-2.5 sm:p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
        <Radio className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-green-600 animate-pulse" />
        <span className="text-xs sm:text-sm font-medium text-green-700 dark:text-green-300">
          🔴 تحديثات فورية
        </span>
      </div>

      {/* Overview Stats */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            نظرة عامة على المواقف
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="text-center p-3 sm:p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
              <div className="text-2xl sm:text-3xl font-bold text-green-600 dark:text-green-400">{totalAvailable}</div>
              <div className="text-[10px] sm:text-xs text-muted-foreground mt-1">مواقف متاحة</div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-red-50 dark:bg-red-950/20 rounded-lg">
              <div className="text-2xl sm:text-3xl font-bold text-red-600 dark:text-red-400">{totalOccupied}</div>
              <div className="text-[10px] sm:text-xs text-muted-foreground mt-1">مشغول حالياً</div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-muted rounded-lg">
              <div className="text-2xl sm:text-3xl font-bold">{totalSpaces}</div>
              <div className="text-[10px] sm:text-xs text-muted-foreground mt-1">إجمالي المواقف</div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-muted rounded-lg">
              <div className="text-2xl sm:text-3xl font-bold">{Math.round(overallOccupancy)}%</div>
              <div className="text-[10px] sm:text-xs text-muted-foreground mt-1">نسبة الإشغال</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Entrances */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Navigation className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            المداخل الرئيسية (5 مداخل)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
            {entrances.map((entrance) => (
              <EntranceMarker
                key={entrance.id}
                entrance={entrance}
                onClick={() => {
                  // Handle entrance navigation
                  console.log("Navigate to entrance:", entrance.entrance_number)
                }}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Parking Areas by Level */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-base sm:text-lg">خريطة المواقف التفاعلية</CardTitle>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            المواقف موزعة جغرافياً حول المسجد النبوي في جميع الاتجاهات
          </p>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0">
          <Tabs defaultValue="A" className="w-full">
            <TabsList className="grid w-full grid-cols-2 h-9 sm:h-10">
              <TabsTrigger value="A" className="gap-1.5 sm:gap-2 text-xs sm:text-sm">
                طابق {getArabicLevel('A')}<Badge variant="secondary" className="text-[10px] sm:text-xs">{levelAreas.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="B" className="gap-1.5 sm:gap-2 text-xs sm:text-sm">
                طابق {getArabicLevel('B')}<Badge variant="secondary" className="text-[10px] sm:text-xs">{levelBreas.length}</Badge>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="A" className="mt-3 sm:mt-4">
              {renderParkingByDirection(levelAreas)}
            </TabsContent>

            <TabsContent value="B" className="mt-3 sm:mt-4">
              {renderParkingByDirection(levelBreas)}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-green-500" />
              <span>متاح {"<"}70%</span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-yellow-500" />
              <span>متوسط 70-90%</span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-red-500" />
              <span>ممتلئ {">"}90%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Parking Details Dialog */}
      <ParkingDetailsDialog area={selectedArea} open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  )
}
