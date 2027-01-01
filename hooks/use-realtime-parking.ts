"use client"

import { useEffect, useState, useMemo } from "react"
import { createClient } from "@/lib/supabase/client"
import type { ParkingArea } from "@/lib/types"

export function useRealtimeParkingAreas(initialData: ParkingArea[]) {
  const [parkingAreas, setParkingAreas] = useState<ParkingArea[]>(initialData)
  const supabase = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key || url.includes("placeholder") || url === "your_supabase_project_url" || key === "your_supabase_anon_key") return null
    try { return createClient() } catch { return null }
  }, [])

  useEffect(() => {
    setParkingAreas(initialData)

    if (!supabase) return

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
