import { Sidebar } from "@/components/dashboard/sidebar"
import { AgentCard } from "@/components/dashboard/agent-card"
import { QueryRouter } from "@/components/dashboard/query-router"
import { AlertsPanel } from "@/components/dashboard/alerts-panel"
const agents = [
  {
    title: "Student Management Agent",
    description: "Manage student records, enrollment, academic performance, and generate comprehensive reports.",
    iconName: "Users" as const,
    href: "/agents/student",
    status: "active" as const,
    quickActions: ["Enroll Student", "View Records", "Export CSV"],
    variant: "blue" as const,
  },
  {
    title: "Faculty Management Agent",
    description: "Handle faculty profiles, workload distribution, subject assignments, and performance tracking.",
    iconName: "GraduationCap" as const,
    href: "/agents/faculty",
    status: "active" as const,
    quickActions: ["Add Faculty", "Assign Subject", "Workload Report"],
    variant: "red" as const,
  },
  {
    title: "Attendance Agent",
    description: "Track and analyze student attendance patterns, generate reports, and identify at-risk students.",
    iconName: "ClipboardCheck" as const,
    href: "/agents/attendance",
    status: "active" as const,
    quickActions: ["Record Attendance", "View Reports", "Find Below 75%"],
    variant: "blue" as const,
  },
  {
    title: "Courses & Curriculum Agent",
    description: "Manage course creation, credit assignments, curriculum updates, and semester planning.",
    iconName: "BookOpen" as const,
    href: "/agents/courses",
    status: "active" as const,
    quickActions: ["Create Course", "Assign Credits", "View Semester"],
    variant: "cyan" as const,
  },
  {
    title: "Analytics & Insights Agent",
    description: "Generate data-driven insights, visualizations, and AI-powered recommendations for improvement.",
    iconName: "BarChart3" as const,
    href: "/agents/analytics",
    status: "active" as const,
    quickActions: ["Pass Rate Analysis", "Trends", "AI Insights"],
    variant: "red" as const,
  },
]

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      
      <main className="ml-64 min-h-screen">
        {}
        <header className="glass-card border-b border-border/50 px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground text-glow-blue">
                DRS²
              </h1>
              <p className="mt-1 text-muted-foreground">
                AI Agents That Run Your University
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="glass-card rounded-lg px-4 py-2">
                <p className="text-xs text-muted-foreground">System Status</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-sm font-medium text-green-500">All Systems Operational</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {}
        <div className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {}
            <div className="lg:col-span-2">
              <h2 className="text-xl font-semibold text-foreground mb-6">AI Agents</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {agents.map((agent) => (
                  <AgentCard key={agent.title} {...agent} />
                ))}
              </div>
            </div>

            {}
            <div className="space-y-6">
              <QueryRouter />
              <AlertsPanel />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
