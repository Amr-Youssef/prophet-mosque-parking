"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import type { ParkingArea, ParkingHistory, Notification } from "@/lib/types"
import { getOccupancyColor, getAvailableSpaces, getLoadPercentage, getArabicUnitCode, getArabicLevel } from "@/lib/types"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { TrendingUp, AlertTriangle, Activity, Clock, MapPin } from "lucide-react"

interface AdminDashboardContentProps {
  parkingAreas: ParkingArea[]
  dailyHistory: ParkingHistory[]
  weeklyHistory: ParkingHistory[]
  notifications: Notification[]
}

export function AdminDashboardContent({
  parkingAreas,
  dailyHistory,
  weeklyHistory,
  notifications,
}: AdminDashboardContentProps) {
  const [timeRange, setTimeRange] = useState<"daily" | "weekly" | "monthly">("daily")

  // Calculate overall statistics
  const totalSpaces = parkingAreas.reduce((sum, area) => sum + area.total_spaces, 0)
  const totalOccupied = parkingAreas.reduce((sum, area) => sum + area.occupied_spaces, 0)
  const totalAvailable = parkingAreas.reduce((sum, area) => sum + getAvailableSpaces(area), 0)
  const overallOccupancy = totalSpaces === 0 ? 0 : (totalOccupied / totalSpaces) * 100

  // High occupancy alerts (>95%)
  const highOccupancyAreas = parkingAreas.filter((area) => getLoadPercentage(area) > 95)

  // Prepare daily chart data
  const dailyChartData = parkingAreas.map((area) => ({
    name: getArabicUnitCode(area.unit_code),
    occupied: area.occupied_spaces,
    available: getAvailableSpaces(area),
    occupancy: getLoadPercentage(area).toFixed(1),
  }))

  // Prepare occupancy distribution for pie chart
  const occupancyBuckets = parkingAreas.reduce(
    (acc, area) => {
      const load = getLoadPercentage(area)
      if (load < 70) acc.available++
      else if (load < 90) acc.moderate++
      else acc.full++
      return acc
    },
    { available: 0, moderate: 0, full: 0 },
  )

  const occupancyDistribution = [
    {
      name: "متاح (<70%)",
      value: occupancyBuckets.available,
      color: "#22c55e",
    },
    {
      name: "متوسط (70-90%)",
      value: occupancyBuckets.moderate,
      color: "#eab308",
    },
    {
      name: "ممتلئ (>90%)",
      value: occupancyBuckets.full,
      color: "#ef4444",
    },
  ]

  // Prepare hourly trend data from daily history
  const hourlyTrend = dailyHistory
    .reduce((acc: any[], record) => {
      const hour = new Date(record.recorded_at).getHours()
      const existing = acc.find((item) => item.hour === hour)

      if (existing) {
        existing.count++
        existing.totalOccupancy += Number.parseFloat(record.occupancy_percentage.toString())
      } else {
        acc.push({
          hour,
          count: 1,
          totalOccupancy: Number.parseFloat(record.occupancy_percentage.toString()),
        })
      }

      return acc
    }, [])
    .map((item) => ({
      hour: `${item.hour}:00`,
      occupancy: (item.totalOccupancy / item.count).toFixed(1),
    }))
    .sort((a, b) => Number.parseInt(a.hour) - Number.parseInt(b.hour))

  // Prepare weekly trend data
  const weeklyTrend = weeklyHistory
    .reduce((acc: any[], record) => {
      const date = new Date(record.recorded_at).toLocaleDateString("ar-SA", {
        month: "short",
        day: "numeric",
      })
      const existing = acc.find((item) => item.date === date)

      if (existing) {
        existing.count++
        existing.totalOccupancy += Number.parseFloat(record.occupancy_percentage.toString())
      } else {
        acc.push({
          date,
          count: 1,
          totalOccupancy: Number.parseFloat(record.occupancy_percentage.toString()),
        })
      }

      return acc
    }, [])
    .map((item) => ({
      date: item.date,
      occupancy: (item.totalOccupancy / item.count).toFixed(1),
    }))

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">إجمالي المواقف</p>
                <p className="text-2xl font-bold">{totalSpaces}</p>
              </div>
              <MapPin className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">متاح الآن</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{totalAvailable}</p>
              </div>
              <Activity className="h-8 w-8 text-green-600 dark:text-green-400 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">نسبة الإشغال</p>
                <p className="text-2xl font-bold">{Math.round(overallOccupancy)}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">تنبيهات</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">{highOccupancyAreas.length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600 dark:text-red-400 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* High Occupancy Alerts */}
      {highOccupancyAreas.length > 0 && (
        <Card className="border-red-500/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
              تنبيهات الإشغال العالي ({">"}95%)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {highOccupancyAreas.map((area) => {
                const occupancy = getLoadPercentage(area)
                return (
                  <div
                    key={area.id}
                    className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/20 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant="destructive">موقف {getArabicUnitCode(area.unit_code)}</Badge>
                      <span className="text-sm">طابق {getArabicLevel(area.level)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{Math.round(occupancy)}% مشغول</span>
                      <span className="text-xs text-muted-foreground">({getAvailableSpaces(area)} متاح)</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts Tabs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart className="h-5 w-5 text-primary" />
            التحليلات والإحصائيات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="current" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="current">الحالة الحالية</TabsTrigger>
              <TabsTrigger value="hourly">اليومي</TabsTrigger>
              <TabsTrigger value="weekly">الأسبوعي</TabsTrigger>
            </TabsList>

            {/* Current Status */}
            <TabsContent value="current" className="mt-6">
              <div className="space-y-6">
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dailyChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" style={{ fontSize: "12px" }} />
                      <YAxis style={{ fontSize: "12px" }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="occupied" fill="#ef4444" name="مشغول" />
                      <Bar dataKey="available" fill="#22c55e" name="متاح" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={occupancyDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry) => `${entry.name}: ${entry.value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {occupancyDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </TabsContent>

            {/* Hourly Trend */}
            <TabsContent value="hourly" className="mt-6">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={hourlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="hour" style={{ fontSize: "12px" }} />
                    <YAxis style={{ fontSize: "12px" }} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="occupancy"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      name="نسبة الإشغال %"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            {/* Weekly Trend */}
            <TabsContent value="weekly" className="mt-6">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weeklyTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" style={{ fontSize: "12px" }} />
                    <YAxis style={{ fontSize: "12px" }} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="occupancy"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      name="نسبة الإشغال %"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Parking Areas Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            جدول المواقف التفصيلي
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                 <tr className="border-b">
                  <th className="text-right p-3 text-sm font-semibold whitespace-nowrap">رمز الوحدة</th>
                  <th className="text-right p-3 text-sm font-semibold whitespace-nowrap">رقم الموقف</th>
                  <th className="text-right p-3 text-sm font-semibold whitespace-nowrap">الطابق</th>
                  <th className="text-right p-3 text-sm font-semibold whitespace-nowrap">الاتجاه</th>
                  <th className="text-right p-3 text-sm font-semibold whitespace-nowrap">الإجمالي</th>
                  <th className="text-right p-3 text-sm font-semibold whitespace-nowrap">المشغول</th>
                  <th className="text-right p-3 text-sm font-semibold whitespace-nowrap">المتاح</th>
                  <th className="text-right p-3 text-sm font-semibold whitespace-nowrap">نسبة الإشغال</th>
                  <th className="text-right p-3 text-sm font-semibold whitespace-nowrap">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {parkingAreas.map((area) => {
                  const occupancy = getLoadPercentage(area)
                  const colorClass = getOccupancyColor(occupancy)
                  const availableSpaces = getAvailableSpaces(area)

                  return (
                    <tr key={area.id} className="border-b hover:bg-muted/50">
                      <td className="p-3 text-sm font-semibold whitespace-nowrap">{getArabicUnitCode(area.unit_code)}</td>
                      <td className="p-3 text-sm whitespace-nowrap">{area.area_number}</td>
                      <td className="p-3 text-sm whitespace-nowrap">{getArabicLevel(area.level)}</td>
                      <td className="p-3 text-sm whitespace-nowrap">{area.direction_ar}</td>
                      <td className="p-3 text-sm whitespace-nowrap">{area.total_spaces}</td>
                      <td className="p-3 text-sm text-red-600 dark:text-red-400 whitespace-nowrap">{area.occupied_spaces}</td>
                      <td className="p-3 text-sm font-semibold text-green-600 dark:text-green-400 whitespace-nowrap">
                        {availableSpaces}
                      </td>
                      <td className="p-3 text-sm whitespace-nowrap">{Math.round(occupancy)}%</td>
                      <td className="p-3 whitespace-nowrap">
                        <div
                          className={`inline-block px-2 py-1 rounded text-xs font-semibold text-white ${colorClass}`}
                        >
                          {occupancy < 70 ? "متاح" : occupancy < 90 ? "متوسط" : "ممتلئ"}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Recent Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            آخر الإشعارات
          </CardTitle>
        </CardHeader>
        <CardContent>
          {notifications.length > 0 ? (
            <div className="space-y-2">
              {notifications.map((notification) => (
                <div key={notification.id} className="flex items-start gap-3 p-3 border rounded-lg">
                  <div
                    className={`p-2 rounded-full ${
                      notification.type === "alert"
                        ? "bg-red-100 dark:bg-red-950"
                        : notification.type === "warning"
                          ? "bg-yellow-100 dark:bg-yellow-950"
                          : "bg-blue-100 dark:bg-blue-950"
                    }`}
                  >
                    <AlertTriangle
                      className={`h-4 w-4 ${
                        notification.type === "alert"
                          ? "text-red-600"
                          : notification.type === "warning"
                            ? "text-yellow-600"
                            : "text-blue-600"
                      }`}
                    />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm">{notification.title_ar}</div>
                    <div className="text-xs text-muted-foreground mt-1">{notification.message_ar}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {new Date(notification.created_at).toLocaleString("ar-SA")}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">لا توجد إشعارات حديثة</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
