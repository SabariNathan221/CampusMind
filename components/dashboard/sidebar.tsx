"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  ClipboardCheck,
  BookOpen,
  BarChart3,
  Wrench,
  Play,
  FileText,
  Brain,
  Bot,
} from "lucide-react"
import { useStore } from "@/lib/data/store"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/agents/student", label: "Student Agent", icon: Users },
  { href: "/agents/faculty", label: "Faculty Agent", icon: GraduationCap },
  { href: "/agents/attendance", label: "Attendance Agent", icon: ClipboardCheck },
  { href: "/agents/courses", label: "Courses Agent", icon: BookOpen },
  { href: "/agents/analytics", label: "Analytics & Insights", icon: BarChart3 },
  { href: "/agent-builder", label: "Agent Builder", icon: Wrench },
  { href: "/audit-logs", label: "Audit Logs", icon: FileText },
]

export function Sidebar() {
  const pathname = usePathname()
  const { customAgents } = useStore() 

  
  const allNavItems: any[] = [
    ...navItems.slice(0, 6), 
    ...customAgents.map(agent => ({
      href: `/agents/${agent.id}`,
      label: agent.name,
      icon: Bot, 
      isCustom: true,
      operations: agent.operations
    })),
    ...navItems.slice(6), 
  ]

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 glass-card border-r border-border/50">
      <div className="flex h-full flex-col">
        {}
        <div className="flex items-center gap-3 border-b border-border/50 p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/20 glow-blue">
            <Brain className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground text-glow-blue">DRS²</h1>
            <p className="text-xs text-muted-foreground">Actionable AI Agent</p>
          </div>
        </div>

        {}
        <nav className="flex-1 space-y-1 p-4 overflow-y-auto">
          {allNavItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <div key={item.href} className="space-y-1">
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-300",
                    isActive
                      ? "bg-primary/20 text-primary border-glow-blue border"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <item.icon className={cn("h-5 w-5", isActive && "text-primary")} />
                  {item.label}
                </Link>
                
                {}
                {item.isCustom && item.operations && item.operations.length > 0 && (
                  <div className="ml-9 flex flex-col gap-1 border-l border-border/50 pl-4 py-1">
                    {item.operations.map((op: any, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-[11px] text-muted-foreground/70 py-1 font-medium">
                        <div className="h-1 w-1 rounded-full bg-primary/40 shrink-0" />
                        {op.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        {}
        <div className="border-t border-border/50 p-4">
          <div className="glass-card rounded-lg p-3">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              {}
            </div>
            {}
          </div>
        </div>
      </div>
    </aside>
  )
}
