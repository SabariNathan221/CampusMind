"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  FileText,
  Search,
  Filter,
  UserPlus,
  Edit,
  Trash2,
  BookOpen,
  ClipboardCheck,
  Download,
  BarChart3,
} from "lucide-react"
import { cn } from "@/lib/utils"

import { useStore } from "@/lib/data/store"

const filterOptions = ["All Actions", "Create", "Update", "Delete", "Export", "Alert", "Analytics"]


const IconMap: Record<string, React.ElementType> = {
  UserPlus, Edit, Trash2, BookOpen, ClipboardCheck, Download, BarChart3, FileText,
}

export default function AuditLogsPage() {
  const { auditLogs } = useStore()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("All Actions")
  const [selectedLog, setSelectedLog] = useState<typeof auditLogs[0] | null>(null)

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch = 
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.description.toLowerCase().includes(search.toLowerCase()) ||
      log.agent.toLowerCase().includes(search.toLowerCase())
    
    const matchesFilter = filter === "All Actions" || log.type.toLowerCase() === filter.toLowerCase()
    
    return matchesSearch && matchesFilter
  })

  const handleExport = () => {
    if (filteredLogs.length === 0) return
    const headers = ["ID", "Action", "Description", "Agent", "User", "Timestamp", "Type"]
    const rows = filteredLogs.map(log => 
      [
        log.id,
        `"${log.action.replace(/"/g, '""')}"`,
        `"${log.description.replace(/"/g, '""')}"`,
        `"${log.agent.replace(/"/g, '""')}"`,
        `"${log.user.replace(/"/g, '""')}"`,
        log.timestamp,
        log.type
      ].join(",")
    )
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n")
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `audit-logs-${new Date().toISOString().split("T")[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      
      <main className="ml-64 min-h-screen">
        {}
        <header className="glass-card border-b border-border/50 px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-secondary/50">
                <FileText className="h-7 w-7 text-muted-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Audit Logs</h1>
                <p className="text-muted-foreground">
                  Track all system actions and changes across agents.
                </p>
              </div>
            </div>
            <Button variant="outline" className="border-border/50" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Export Logs
            </Button>
          </div>
        </header>

        {}
        <div className="p-8">
          {}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search audit logs..."
                className="pl-9 bg-secondary/50 border-border/50"
              />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="border-border/50">
                  <Filter className="h-4 w-4 mr-2" />
                  {filter}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="glass-card border-border/50">
                {filterOptions.map((option) => (
                  <DropdownMenuItem
                    key={option}
                    onClick={() => setFilter(option)}
                    className={cn(filter === option && "bg-primary/20")}
                  >
                    {option}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {}
          <div className="glass-card rounded-xl p-6">
            <div className="relative">
              {}
              <div className="absolute left-6 top-0 bottom-0 w-px bg-border/50" />

              {}
              <div className="space-y-6">
                {filteredLogs.map((log) => {
                  const Icon = IconMap[log.iconName] || FileText
                  return (
                  <div key={log.id} className="relative flex gap-6">
                    {}
                    <div
                      className={cn(
                        "relative z-10 flex h-12 w-12 items-center justify-center rounded-xl shrink-0",
                        log.type === "create" && "bg-green-500/20",
                        log.type === "update" && "bg-primary/20",
                        log.type === "delete" && "bg-accent/20",
                        log.type === "export" && "bg-yellow-500/20",
                        log.type === "alert" && "bg-orange-500/20",
                        log.type === "analytics" && "bg-blue-500/20"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-5 w-5",
                          log.type === "create" && "text-green-500",
                          log.type === "update" && "text-primary",
                          log.type === "delete" && "text-accent",
                          log.type === "export" && "text-yellow-500",
                          log.type === "alert" && "text-orange-500",
                          log.type === "analytics" && "text-blue-500"
                        )}
                      />
                    </div>

                    {}
                    <div 
                      className="flex-1 rounded-lg bg-secondary/20 p-4 hover:bg-secondary/30 transition-colors cursor-pointer"
                      onClick={() => setSelectedLog(log)}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-medium text-foreground">{log.action}</h3>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{log.description}</p>
                          <div className="flex items-center gap-3 mt-3">
                            <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs text-primary">
                              {log.agent}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              by {log.user}
                            </span>
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {log.timestamp}
                        </span>
                      </div>
                    </div>
                  </div>
                )})}
              </div>
            </div>

            {filteredLogs.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No audit logs found matching your criteria.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-border/50 bg-background p-6 shadow-xl glass-card">
            <h2 className="text-xl font-semibold mb-4 text-foreground">{selectedLog.action}</h2>
            
            <div className="space-y-4 mb-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground mb-1">Agent</p>
                  <p className="font-medium text-foreground">{selectedLog.agent}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">User</p>
                  <p className="font-medium text-foreground">{selectedLog.user}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">Timestamp</p>
                  <p className="font-medium text-foreground">{selectedLog.timestamp}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">Type</p>
                  <p className="font-medium capitalize text-foreground">{selectedLog.type}</p>
                </div>
              </div>
              
              <div className="rounded-lg bg-secondary/30 p-4">
                <p className="text-sm font-medium text-foreground mb-2">Description / Details</p>
                <div className="text-sm text-muted-foreground whitespace-pre-wrap max-h-64 overflow-y-auto">
                  {selectedLog.description}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button onClick={() => setSelectedLog(null)} className="w-full sm:w-auto">
                Close Details
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
