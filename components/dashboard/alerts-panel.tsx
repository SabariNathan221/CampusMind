"use client"

import { useMemo } from "react"
import { AlertTriangle, Bell, Info, TrendingDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { useStore } from "@/lib/data/store"

export function AlertsPanel() {
  const { students } = useStore()

  const alerts = useMemo(() => {
    const list: { id: string | number; type: "warning" | "danger" | "info"; title: string; message: string; time: string; icon: any }[] = []

    
    const lowAttendance = students.filter(s => s.attendance < 75).length
    if (lowAttendance > 0) {
      list.push({
        id: "attendance",
        type: "warning",
        title: "Attendance Alert",
        message: `${lowAttendance} student${lowAttendance > 1 ? 's' : ''} dropped below 75% attendance`,
        time: "Just now",
        icon: AlertTriangle,
      })
    }

    
    const atRisk = students.filter(s => s.gpa < 5.0).length
    if (atRisk > 0) {
      list.push({
        id: "risk",
        type: "danger",
        title: "Dropout Risk Alert",
        message: `${atRisk} student${atRisk > 1 ? 's' : ''} at risk of failing`,
        time: "Just now",
        icon: TrendingDown,
      })
    }

    
    list.push({
      id: "system",
      type: "info",
      title: "System Overview",
      message: `Actively tracking ${students.length} enrolled student${students.length !== 1 ? 's' : ''}`,
      time: "Live sync",
      icon: Info,
    })

    return list
  }, [students])

  return (
    <div className="glass-card rounded-xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/20">
          <Bell className="h-5 w-5 text-accent" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground">Real-time Alerts</h3>
          <p className="text-xs text-muted-foreground">System notifications</p>
        </div>
      </div>

      <div className="space-y-3">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={cn(
              "rounded-lg border p-3 transition-all hover:bg-secondary/30",
              alert.type === "warning" && "border-yellow-500/30 bg-yellow-500/5",
              alert.type === "danger" && "border-accent/30 bg-accent/5",
              alert.type === "info" && "border-primary/30 bg-primary/5"
            )}
          >
            <div className="flex items-start gap-3">
              <alert.icon
                className={cn(
                  "h-4 w-4 mt-0.5",
                  alert.type === "warning" && "text-yellow-500",
                  alert.type === "danger" && "text-accent",
                  alert.type === "info" && "text-primary"
                )}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{alert.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
                <p className="text-xs text-muted-foreground/70 mt-1">{alert.time}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
