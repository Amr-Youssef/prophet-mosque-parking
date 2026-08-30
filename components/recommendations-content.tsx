"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { ParkingArea, Entrance } from "@/lib/types"
import { getOccupancyColor, getAvailableSpaces, getLoadPercentage, getArabicUnitCode } from "@/lib/types"
import { MapPin, Navigation, Clock, TrendingUp, Star, Zap, Target } from "lucide-react"
import Link from "next/link"

interface RecommendationsContentProps {
  parkingAreas: ParkingArea[]
  entrances: Entrance[]
}

interface UserLocation {
  latitude: number
  longitude: number
}

interface Recommendation {
  parkingArea: ParkingArea
  nearestEntrance: Entrance
  distance: number
  estimatedTime: number
  probability: number
  score: number
  loadPercentage: number
  availableSpaces: number
}

export function RecommendationsContent({ parkingAreas, entrances }: RecommendationsContentProps) {
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null)
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          })
        },
        () => {
          // Use default location (near Prophet's Mosque)
          setUserLocation({
            latitude: 24.4672,
            longitude: 39.6111,
          })
        },
      )
    } else {
      // Use default location
      setUserLocation({
        latitude: 24.4672,
        longitude: 39.6111,
      })
    }
  }, [])

  useEffect(() => {
    if (userLocation && parkingAreas.length > 0 && entrances.length > 0) {
      calculateRecommendations()
    }
  }, [userLocation, parkingAreas, entrances])

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371 // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  const calculateRecommendations = () => {
    if (!userLocation) return

    // First pass: calculate raw values for all areas to find min/max for normalization
    const rawData = parkingAreas.map((area) => {
      // Prepare coordinates (account for strings from the API)
      const areaLatitude = typeof area.latitude === "string" ? Number(area.latitude) : area.latitude
      const areaLongitude = typeof area.longitude === "string" ? Number(area.longitude) : area.longitude

      // Find nearest entrance to the PARKING AREA (not the user)
      let nearestEntrance = entrances[0]
      let minEntranceDistance = Number.POSITIVE_INFINITY

      if (areaLatitude && areaLongitude) {
        entrances.forEach((entrance) => {
          const dist = calculateDistance(
            areaLatitude,
            areaLongitude,
            entrance.latitude,
            entrance.longitude,
          )
          if (dist < minEntranceDistance) {
            minEntranceDistance = dist
            nearestEntrance = entrance
          }
        })
      }

      // Calculate distance from USER to parking area
      const distance =
        areaLatitude && areaLongitude
          ? calculateDistance(userLocation.latitude, userLocation.longitude, areaLatitude, areaLongitude)
          : 999 // fallback large distance if no coords

      // Calculate occupancy dynamics
      const loadPercentage = getLoadPercentage(area)
      const availableSpaces = getAvailableSpaces(area)

      // Calculate probability of finding parking
      const probability = Math.max(
        0,
        Math.min(100, 105 - loadPercentage + (availableSpaces / area.total_spaces) * 25),
      )

      // Calculate estimated time (distance in km * 10 minutes per km + parking buffer)
      const estimatedTime = Math.round(distance * 10 + (loadPercentage > 80 ? 7 : loadPercentage > 60 ? 4 : 2))

      return {
        area,
        nearestEntrance,
        distance,
        estimatedTime,
        probability,
        loadPercentage,
        availableSpaces,
      }
    })

    // Find min/max for normalization
    const distances = rawData.map(d => d.distance)
    const times = rawData.map(d => d.estimatedTime)
    const minDist = Math.min(...distances)
    const maxDist = Math.max(...distances)
    const minTime = Math.min(...times)
    const maxTime = Math.max(...times)
    const distRange = maxDist - minDist || 1
    const timeRange = maxTime - minTime || 1

    // Second pass: calculate normalized scores
    const recs: Recommendation[] = rawData
      .map((data) => {
        // Normalize all factors to 0-1 range
        const normalizedDistance = (data.distance - minDist) / distRange
        const normalizedLoad = data.loadPercentage / 100
        const normalizedTime = (data.estimatedTime - minTime) / timeRange

        // Calculate recommendation score (lower is better)
        // Factors: distance (35%), overall load (45%), time (20%)
        const score = normalizedDistance * 0.35 + normalizedLoad * 0.45 + normalizedTime * 0.2

        return {
          parkingArea: data.area,
          nearestEntrance: data.nearestEntrance,
          distance: data.distance,
          estimatedTime: data.estimatedTime,
          probability: data.probability,
          score,
          loadPercentage: data.loadPercentage,
          availableSpaces: data.availableSpaces,
        }
      })
      .sort((a, b) => a.score - b.score) // Sort by score (best first)

    setRecommendations(recs)
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center space-y-2">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-sm text-muted-foreground">جاري تحليل البيانات...</p>
        </div>
      </div>
    )
  }

  const bestRecommendation = recommendations[0]

  return (
    <div className="space-y-6">
      {/* User Location */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-full">
              <Target className="h-6 w-6 text-primary" />
            </div>
            <div>
              <div className="font-semibold">موقعك الحالي</div>
              <div className="text-sm text-muted-foreground">
                {userLocation
                  ? `${userLocation.latitude.toFixed(4)}, ${userLocation.longitude.toFixed(4)}`
                  : "جاري تحديد الموقع..."}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Best Recommendation */}
      {bestRecommendation && (
        <Card className="border-2 border-primary shadow-lg">
          <CardHeader className="bg-primary/5">
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-primary fill-primary" />
              أفضل توصية لك
              <Badge className="mr-auto bg-primary">موصى به</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">موقف {getArabicUnitCode(bestRecommendation.parkingArea.unit_code)}</div>
                <div className="text-sm text-muted-foreground">
                  {bestRecommendation.parkingArea.direction_ar}
                </div>
              </div>
              <div
                className={`px-4 py-2 rounded-full text-sm font-semibold text-white ${getOccupancyColor(
                  bestRecommendation.loadPercentage,
                )}`}
              >
                {bestRecommendation.availableSpaces} متاح الآن
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 bg-muted rounded-lg">
                <div className="text-xl font-bold text-primary">{bestRecommendation.distance.toFixed(1)} كم</div>
                <div className="text-xs text-muted-foreground">المسافة</div>
              </div>
              <div className="text-center p-3 bg-muted rounded-lg">
                <div className="text-xl font-bold text-primary">{bestRecommendation.estimatedTime} د</div>
                <div className="text-xs text-muted-foreground">الوقت المتوقع</div>
              </div>
              <div className="text-center p-3 bg-muted rounded-lg">
                <div className="text-xl font-bold text-green-600 dark:text-green-400">
                  {Math.round(bestRecommendation.probability)}%
                </div>
                <div className="text-xs text-muted-foreground">احتمالية</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">
              <div className="p-3 bg-muted rounded-lg">
                <div className="font-semibold text-foreground text-green-600">
                  {getAvailableSpaces(bestRecommendation.parkingArea)}
                </div>
                <div className="text-xs mt-1">متاح الآن</div>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <div className="font-semibold text-foreground text-red-600">
                  {bestRecommendation.parkingArea.occupied_spaces}
                </div>
                <div className="text-xs mt-1">مركبات متوقفة</div>
              </div>
            </div>

            <div className="flex items-center gap-2 p-3 bg-primary/5 rounded-lg">
              <Navigation className="h-5 w-5 text-primary" />
              <div className="text-sm">
                <span className="font-semibold">أقرب مدخل: </span>
                {bestRecommendation.nearestEntrance.name_ar}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button asChild className="w-full">
                <Link href={`/parking/${bestRecommendation.parkingArea.unit_code}`}>
                  <Zap className="ml-2 h-4 w-4" />
                  عرض التفاصيل
                </Link>
              </Button>
              <Button variant="outline" className="w-full bg-transparent">
                <Navigation className="ml-2 h-4 w-4" />
                ابدأ التنقل
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Other Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            خيارات أخرى
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {recommendations.slice(1, 6).map((rec, index) => {
            return (
              <div key={rec.parkingArea.id} className="p-4 border rounded-lg hover:bg-muted transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted text-sm font-semibold">
                      {index + 2}
                    </div>
                    <div>
                      <div className="font-semibold">موقف {getArabicUnitCode(rec.parkingArea.unit_code)}</div>
                      <div className="text-xs text-muted-foreground">
                        {rec.parkingArea.direction_ar}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${getOccupancyColor(
                      rec.loadPercentage,
                    )}`}
                  >
                    {rec.availableSpaces} متاح الآن
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-muted-foreground" />
                    <span>{rec.distance.toFixed(1)} كم</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span>{rec.estimatedTime} دقيقة</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <TrendingUp className="h-3 w-3 text-muted-foreground" />
                    <span>{Math.round(rec.probability)}% احتمالية</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Zap className="h-3 w-3 text-green-500" />
                    <span>{getAvailableSpaces(rec.parkingArea)} متاح</span>
                  </div>
                </div>

                <Button asChild variant="outline" size="sm" className="w-full mt-3 bg-transparent">
                  <Link href={`/parking/${rec.parkingArea.unit_code}`}>عرض التفاصيل</Link>
                </Button>
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Analysis Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <Zap className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-foreground mb-1">كيف نحسب التوصيات؟</p>
              <p>
                نستخدم خوارزمية ذكية تأخذ في الاعتبار موقعك الحالي، المسافة إلى كل موقف، نسبة الإشغال الحالية، والوقت
                المتوقع للوصول لنقدم لك أفضل الخيارات المتاحة.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
