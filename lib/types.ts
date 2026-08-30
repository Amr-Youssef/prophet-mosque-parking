export interface ParkingArea {
  id: string
  unit_code: string
  area_number: number
  level: "A" | "B"
  direction: "north" | "south" | "east" | "west"
  direction_ar: string
  direction_en: string
  total_spaces: number
  occupied_spaces: number
  reserved_spaces: number
  latitude: number | string | null
  longitude: number | string | null
  description_ar: string | null
  description_en: string | null
  created_at: string
  updated_at: string
}

export interface Entrance {
  id: string
  entrance_number: number
  name_ar: string
  name_en: string
  latitude: number
  longitude: number
  created_at: string
}

export interface EntranceParkingArea {
  id: string
  entrance_id: string
  parking_area_id: string
  created_at: string
}

export interface ParkingHistory {
  id: string
  parking_area_id: string
  occupied_spaces: number
  occupancy_percentage: number
  recorded_at: string
}

export interface Notification {
  id: string
  title_ar: string
  title_en: string
  message_ar: string
  message_en: string
  type: "warning" | "info" | "alert"
  parking_area_id: string | null
  payload?: Record<string, unknown> | null
  created_at: string
  is_read: boolean
}

export interface UserSettings {
  id: string
  language: "ar" | "en"
  notifications_enabled: boolean
  high_occupancy_alerts: boolean
  map_type: "standard" | "satellite"
  notification_sensitivity: "low" | "medium" | "high"
  created_at: string
  updated_at: string
}

export type OccupancyStatus = "available" | "moderate" | "full"

export function getOccupancyStatus(percentage: number): OccupancyStatus {
  if (percentage < 70) return "available"
  if (percentage < 90) return "moderate"
  return "full"
}

export function getOccupancyColor(percentage: number): string {
  if (percentage < 70) return "bg-green-500"
  if (percentage < 90) return "bg-yellow-500"
  return "bg-red-500"
}

export function getDirectionLabel(direction?: string, directionAr?: string): string {
  if (directionAr) return directionAr

  switch (direction) {
    case "north":
      return "الشمال"
    case "south":
      return "الجنوب"
    case "east":
      return "الشرق"
    case "west":
      return "الغرب"
    default:
      return ""
  }
}

export function getParkingAreasByDirection(areas: ParkingArea[], direction: string): ParkingArea[] {
  return areas
    .filter((area) => area.direction === direction)
    .sort((a, b) => a.area_number - b.area_number)
}

export function getLoadPercentage(area: Pick<ParkingArea, "occupied_spaces" | "reserved_spaces" | "total_spaces">): number {
  if (area.total_spaces === 0) return 0
  const reserved = area.reserved_spaces || 0
  return Math.min(((area.occupied_spaces + reserved) / area.total_spaces) * 100, 100)
}

export function getAvailableSpaces(area: Pick<ParkingArea, "occupied_spaces" | "reserved_spaces" | "total_spaces">): number {
  const reserved = area.reserved_spaces || 0
  return Math.max(area.total_spaces - area.occupied_spaces - reserved, 0)
}

export function getArabicUnitCode(unitCode: string): string {
  // Convert A1 to 1أ, B2 to 2ب, etc.
  const match = unitCode.match(/([AB])(\d+)/)
  if (!match) return unitCode
  
  const [, level, number] = match
  const arabicLevel = level === 'A' ? 'أ' : 'ب'
  return `${number}${arabicLevel}`
}

export function getArabicLevel(level: string): string {
  return level === 'A' ? 'أ' : level === 'B' ? 'ب' : level
}
