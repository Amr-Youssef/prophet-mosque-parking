"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bell } from "lucide-react"
import { AlertTriangle, Info, AlertCircle, CheckCircle2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface Notification {
  id: string
  type: string
  title_ar: string
  message_ar: string
  created_at: string
  is_read: boolean
}

interface NotificationsContentProps {
  notifications: Notification[]
}

export function NotificationsContent({ notifications: initialNotifications }: NotificationsContentProps) {
  const [notifications, setNotifications] = useState(initialNotifications)
  const [markingRead, setMarkingRead] = useState<string | null>(null)

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "alert":
        return <AlertTriangle className="h-5 w-5 text-red-600" />
      case "warning":
        return <AlertCircle className="h-5 w-5 text-yellow-600" />
      case "info":
        return <Info className="h-5 w-5 text-blue-600" />
      default:
        return <Info className="h-5 w-5 text-blue-600" />
    }
  }

  const getNotificationBgColor = (type: string) => {
    switch (type) {
      case "alert":
        return "bg-red-100 dark:bg-red-950"
      case "warning":
        return "bg-yellow-100 dark:bg-yellow-950"
      case "info":
        return "bg-blue-100 dark:bg-blue-950"
      default:
        return "bg-blue-100 dark:bg-blue-950"
    }
  }

  const handleMarkAsRead = async (id: string) => {
    setMarkingRead(id)
    const supabase = createClient()

    try {
      const { error } = await supabase.from("notifications").update({ is_read: true }).eq("id", id)

      if (error) {
        console.error("Error marking notification as read:", error)
        return
      }

      setNotifications((prev) => prev.map((notif) => (notif.id === id ? { ...notif, is_read: true } : notif)))
    } catch (error) {
      console.error("Error marking notification as read:", error)
    } finally {
      setMarkingRead(null)
    }
  }

  const handleMarkAllAsRead = async () => {
    const supabase = createClient()

    try {
      const { error } = await supabase.from("notifications").update({ is_read: true }).eq("is_read", false)

      if (error) {
        console.error("Error marking all notifications as read:", error)
        return
      }

      setNotifications((prev) => prev.map((notif) => ({ ...notif, is_read: true })))
    } catch (error) {
      console.error("Error marking all notifications as read:", error)
    }
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length

  if (notifications.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <div className="p-4 bg-muted rounded-full">
                <Bell className="h-8 w-8 text-muted-foreground" />
              </div>
            </div>
            <p className="text-lg font-semibold">لا توجد إشعارات</p>
            <p className="text-sm text-muted-foreground">سيتم عرض الإشعارات الجديدة هنا</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{notifications.length} إشعار</Badge>
          {unreadCount > 0 && <Badge variant="default">{unreadCount} غير مقروء</Badge>}
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAllAsRead} className="bg-transparent">
            <CheckCircle2 className="ml-2 h-4 w-4" />
            تحديد الكل كمقروء
          </Button>
        )}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {notifications.map((notification) => (
          <Card
            key={notification.id}
            className={`transition-all ${notification.is_read ? "opacity-60" : "border-primary/50"}`}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-full flex-shrink-0 ${getNotificationBgColor(notification.type)}`}>
                  {getNotificationIcon(notification.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-semibold text-sm">{notification.title_ar}</h3>
                    {!notification.is_read && (
                      <Badge variant="default" className="flex-shrink-0 text-xs">
                        جديد
                      </Badge>
                    )}
                  </div>

                  <p className="text-sm text-muted-foreground mb-2">{notification.message_ar}</p>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {new Date(notification.created_at).toLocaleString("ar-SA", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>

                    {!notification.is_read && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleMarkAsRead(notification.id)}
                        disabled={markingRead === notification.id}
                        className="h-8 text-xs"
                      >
                        {markingRead === notification.id ? (
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary" />
                        ) : (
                          <>
                            <CheckCircle2 className="ml-1 h-3 w-3" />
                            تحديد كمقروء
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-foreground mb-1">حول الإشعارات</p>
              <p>
                يتم إرسال الإشعارات تلقائياً عند حدوث تغييرات مهمة في حالة المواقف، مثل الإشغال العالي أو توفر مواقف
                جديدة. يمكنك التحكم في تفضيلات الإشعارات من صفحة الإعدادات.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
