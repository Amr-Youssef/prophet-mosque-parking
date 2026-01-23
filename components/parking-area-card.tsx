"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { ParkingArea } from "@/lib/types"
import { getOccupancyColor, getDirectionLabel, getAvailableSpaces, getLoadPercentage, getArabicUnitCode, getArabicLevel } from "@/lib/types"
import { MapPin, Compass } from "lucide-react"

interface ParkingAreaCardProps {
  area: ParkingArea
  onClick: () => void
}

export function ParkingAreaCard({ area, onClick }: ParkingAreaCardProps) {
  const loadPercentage = getLoadPercentage(area)
  const colorClass = getOccupancyColor(loadPercentage)
  const availableSpaces = getAvailableSpaces(area)
  const directionLabel = area.direction_ar || getDirectionLabel(area.direction)

  return (
    <Card className="relative cursor-pointer transition-all hover:scale-105 hover:shadow-lg p-3 sm:p-4" onClick={onClick}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" />
          <span className="font-bold text-base sm:text-lg">موقف {getArabicUnitCode(area.unit_code)}</span>
        </div>
        <span className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">
          طابق {getArabicLevel(area.level)} • {area.area_number}
        </span>
      </div>

      {directionLabel && (
        <div className="flex items-center gap-1 mb-2">
          <Compass className="h-3 w-3 text-muted-foreground" />
          <Badge variant="outline" className="text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5">
            {directionLabel}
          </Badge>
        </div>
      )}

      <div className="space-y-1.5 sm:space-y-2">
        <div className="flex justify-between text-xs sm:text-sm">
          <span>متاح الآن:</span>
          <span className="font-semibold text-green-600">{availableSpaces}</span>
        </div>
        <div className="flex justify-between text-xs sm:text-sm">
          <span>مشغول:</span>
          <span className="font-semibold text-red-600">{area.occupied_spaces}</span>
        </div>

        <div className="w-full bg-secondary rounded-full h-1.5 sm:h-2 overflow-hidden">
          <div
            className={`h-full ${colorClass} transition-all duration-300`}
            style={{ width: `${loadPercentage}%` }}
          />
        </div>

        <div className="flex justify-between text-[10px] sm:text-xs text-muted-foreground">
          <span>{Math.round(loadPercentage)}% إشغال</span>
          <span>{area.total_spaces} إجمالي</span>
        </div>
      </div>
    </Card>
  )
}
