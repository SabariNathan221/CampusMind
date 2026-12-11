"use client"

import Link from "next/link"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ArrowRight, Users, GraduationCap, ClipboardCheck, BookOpen, BarChart3 } from "lucide-react"

const iconMap = {
  Users,
  GraduationCap,
  ClipboardCheck,
  BookOpen,
  BarChart3,
}

interface AgentCardProps {
  title: string
  description: string
  iconName: keyof typeof iconMap
  href: string
  status?: "active" | "idle" | "processing"
  quickActions?: string[]
  variant?: "blue" | "red" | "cyan"
}

export function AgentCard({
  title,
  description,
  iconName,
  href,
  status = "active",
  quickActions = [],
  variant = "blue",
}: AgentCardProps) {
  const Icon = iconMap[iconName]
  const statusColors = {
    active: "bg-green-500",
    idle: "bg-yellow-500",
    processing: "bg-primary animate-pulse",
  }

  const variantStyles = {
    blue: "hover:border-glow-blue",
    red: "hover:border-glow-red",
    cyan: "hover:glow-cyan hover:border-neon-cyan/50",
  }

  return (
    <div
      className={cn(
        "group glass-card rounded-xl p-6 transition-all duration-500 glass-card-hover cursor-pointer",
        variantStyles[variant]
      )}
    >
      <div className="flex items-start justify-between">
        <div
          className={cn(
            "flex h-12 w-12 items-center justify-center rounded-lg transition-all duration-300",
            variant === "blue" && "bg-primary/20 group-hover:glow-blue",
            variant === "red" && "bg-accent/20 group-hover:glow-red",
            variant === "cyan" && "bg-neon-cyan/20 group-hover:glow-cyan"
          )}
        >
          <Icon
            className={cn(
              "h-6 w-6 transition-colors",
              variant === "blue" && "text-primary",
              variant === "red" && "text-accent",
              variant === "cyan" && "text-neon-cyan"
            )}
          />
        </div>
        <div className="flex items-center gap-2">
          <div className={cn("h-2 w-2 rounded-full", statusColors[status])} />
          <span className="text-xs text-muted-foreground capitalize">{status}</span>
        </div>
      </div>

      <h3 className="mt-4 text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{description}</p>

      {quickActions.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {quickActions.slice(0, 3).map((action) => (
            <span
              key={action}
              className="rounded-full bg-secondary/50 px-2 py-1 text-xs text-muted-foreground"
            >
              {action}
            </span>
          ))}
        </div>
      )}

      <Link href={href} className="mt-6 block">
        <Button
          variant="outline"
          className={cn(
            "w-full border-border/50 bg-transparent transition-all duration-300",
            "group-hover:border-primary group-hover:bg-primary/10 group-hover:text-primary"
          )}
        >
          Open Workspace
          <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Button>
      </Link>
    </div>
  )
}
