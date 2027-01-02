"use client"

import { useEffect, useRef } from "react"
import { createGuide } from "@/components/parking-guide.js"
import { useRealtimeParkingAreas } from "@/hooks/use-realtime-parking"
import type { ParkingArea } from "@/lib/types"

export function ParkingMapClient({ parkingAreas }: { parkingAreas: ParkingArea[] }) {
  const rows = useRealtimeParkingAreas(parkingAreas)
  const container = useRef<HTMLDivElement>(null)
  const guide = useRef<ReturnType<typeof createGuide> | null>(null)

  useEffect(() => {
    if (!container.current) return
    const instance = createGuide(container.current)
    guide.current = instance
    return () => {
      instance.destroy()
      guide.current = null
    }
  }, [])

  useEffect(() => {
    guide.current?.update(rows)
  }, [rows])

  return <div ref={container} />
}
