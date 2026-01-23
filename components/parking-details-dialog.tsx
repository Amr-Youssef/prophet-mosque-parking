"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import type { ParkingArea } from "@/lib/types"
import { getOccupancyColor, getOccupancyStatus, getAvailableSpaces, getLoadPercentage, getArabicUnitCode, getArabicLevel } from "@/lib/types"
import { MapPin, Navigation, Clock, TrendingUp } from "lucide-react"
import Link from "next/link"

interface ParkingDetailsDialogProps {
  area: ParkingArea | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ParkingDetailsDialog({ area, open, onOpenChange }: ParkingDetailsDialogProps) {
  if (!area) return null

  const loadPercentage = getLoadPercentage(area)
  const colorClass = getOccupancyColor(loadPercentage)
  const status = getOccupancyStatus(loadPercentage)
  const availableSpaces = getAvailableSpaces(area)

  const statusText = {
    available: "متاح",
    moderate: "متوسط الازدحام",
    full: "ممتلئ",
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <MapPin className="h-5 w-5 text-primary" />
            موقف {getArabicUnitCode(area.unit_code)}
          </DialogTitle>
          <DialogDescription>طابق {getArabicLevel(area.level)} • رقم {area.area_number}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Occupancy Status */}
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <span className="text-sm font-medium">الحالة:</span>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold text-white ${colorClass}`}>
              {statusText[status]}
            </span>
          </div>

          {/* Available Spaces */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-card border rounded-lg">
              <div className="text-2xl font-bold text-green-600">{availableSpaces}</div>
              <div className="text-xs text-muted-foreground">متاح الآن</div>
            </div>
            <div className="p-4 bg-card border rounded-lg">
              <div className="text-2xl font-bold text-red-600">{area.occupied_spaces}</div>
              <div className="text-xs text-muted-foreground">مشغول حالياً</div>
            </div>
          </div>

          {/* Occupancy Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>نسبة الإشغال</span>
              <span className="font-semibold">{Math.round(loadPercentage)}%</span>
            </div>
            <div className="w-full bg-secondary rounded-full h-3 overflow-hidden">
              <div
                className={`h-full ${colorClass} transition-all duration-300`}
                style={{ width: `${loadPercentage}%` }}
              />
            </div>
          </div>

          {/* Quick Info */}
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>الوقت المتوقع للوصول: 5-8 دقائق</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>الاتجاه: {area.direction_ar}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <TrendingUp className="h-4 w-4" />
              <span>احتمالية إيجاد موقف: {loadPercentage < 70 ? "عالية" : loadPercentage < 90 ? "متوسطة" : "منخفضة"}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Button asChild className="flex-1">
              <Link href={`/parking/${area.unit_code}`}>
                <Navigation className="ml-2 h-4 w-4" />
                عرض التفاصيل
              </Link>
            </Button>
            <Button variant="outline" className="flex-1 bg-transparent">
              <MapPin className="ml-2 h-4 w-4" />
              التنقل
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
