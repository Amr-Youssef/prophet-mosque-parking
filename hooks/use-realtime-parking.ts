"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { ParkingArea } from "@/lib/types"

export function useRealtimeParkingAreas(initialData: ParkingArea[]) {
  const [parkingAreas, setParkingAreas] = useState<ParkingArea[]>(initialData)
  const supabase = createClient()

  useEffect(() => {
    setParkingAreas(initialData)

    // Subscribe to real-time changes
    const channel = supabase
      .channel("parking_areas_changes")
      .on(
        "postgres_changes",
        {
          event: "*", // Listen to all events (INSERT, UPDATE, DELETE)
          schema: "public",
          table: "parking_areas",
        },
        (payload) => {
          console.log("Real-time update:", payload)

          if (payload.eventType === "INSERT") {
            setParkingAreas((current) => [...current, payload.new as ParkingArea])
          } else if (payload.eventType === "UPDATE") {
            setParkingAreas((current) =>
              current.map((area) => (area.id === payload.new.id ? (payload.new as ParkingArea) : area))
            )
          } else if (payload.eventType === "DELETE") {
            setParkingAreas((current) => current.filter((area) => area.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel)
    }
  }, [initialData, supabase])

  return parkingAreas
}
