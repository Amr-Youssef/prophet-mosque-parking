"use client"

import { Button } from "@/components/ui/button"
import type { Entrance } from "@/lib/types"
import { DoorOpen } from "lucide-react"

interface EntranceMarkerProps {
  entrance: Entrance
  onClick: () => void
}

export function EntranceMarker({ entrance, onClick }: EntranceMarkerProps) {
  return (
    <Button
      variant="outline"
      size="sm"
      className="flex items-center gap-1.5 sm:gap-2 bg-primary text-primary-foreground hover:bg-primary/90 h-8 sm:h-9 px-2 sm:px-3"
      onClick={onClick}
    >
      <DoorOpen className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      <span className="text-[11px] sm:text-xs">{entrance.name_ar}</span>
    </Button>
  )
}
