"use client"

import { useEffect, useState } from "react"

export function CurrentTime() {
  const [time, setTime] = useState<string>("")

  useEffect(() => {
    // Set initial time
    const updateTime = () => {
      setTime(
        new Date().toLocaleTimeString("ar-SA", {
          hour: "2-digit",
          minute: "2-digit",
        })
      )
    }

    updateTime()
    
    // Update every minute
    const interval = setInterval(updateTime, 60000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="text-left">
      <div className="text-[10px] sm:text-xs text-muted-foreground">الوقت الحالي</div>
      <div className="text-xs sm:text-sm font-semibold">
        {time || "--:--"}
      </div>
    </div>
  )
}
