"use client"

import { Sidebar } from "@/components/dashboard/sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send, Mic } from "lucide-react"
import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react"
import { useState, useRef, useEffect } from "react"
import type { RouteResult } from "@/lib/utils/agent-router"
import { ChartOverlay } from "@/components/ui/chart-overlay"
import type { ChartData } from "@/lib/utils/agent-router"

interface Action {
  label: string
  icon: LucideIcon
  onClick?: () => void
}

interface AgentWorkspaceProps {
  title: string
  description: string
  icon: LucideIcon
  actions: Action[]
  suggestedQueries: string[]
  children?: React.ReactNode
  variant?: "blue" | "red" | "cyan"
  onQuery?: (query: string) => Promise<RouteResult>
}

export function AgentWorkspace({
  title,
  description,
  icon: Icon,
  actions,
  suggestedQueries,
  children,
  variant = "blue",
  onQuery,
}: AgentWorkspaceProps) {
  const [query, setQuery] = useState("")
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string; agent?: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [chartData, setChartData] = useState<ChartData | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = async () => {
    if (!query.trim()) return
    const userQuery = query
    setMessages(prev => [...prev, { role: "user", content: userQuery }])
    setQuery("")
    setLoading(true)

    try {
      if (onQuery) {
        const result = await onQuery(userQuery)
        setMessages(prev => [...prev, { role: "assistant", content: result.response, agent: result.agent }])
        if (result.chartData) setChartData(result.chartData)
      } else {
        setMessages(prev => [...prev, { role: "assistant", content: `I'm processing your request: "${userQuery}". Please use the quick action buttons above for specific operations.` }])
      }
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I encountered an error. Please check your connection." }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {chartData && <ChartOverlay chartData={chartData} onClose={() => setChartData(null)} />}
      <Sidebar />
      
      <main className="ml-64 min-h-screen">
        {}
        <header className="glass-card border-b border-border/50 px-8 py-6">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "flex h-14 w-14 items-center justify-center rounded-xl transition-all",
                variant === "blue" && "bg-primary/20 glow-blue",
                variant === "red" && "bg-accent/20 glow-red",
                variant === "cyan" && "bg-neon-cyan/20 glow-cyan"
              )}
            >
              <Icon
                className={cn(
                  "h-7 w-7",
                  variant === "blue" && "text-primary",
                  variant === "red" && "text-accent",
                  variant === "cyan" && "text-neon-cyan"
                )}
              />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">{title}</h1>
              <p className="text-muted-foreground">{description}</p>
            </div>
          </div>
        </header>

        {}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-8">
          {}
          <div className="lg:col-span-2 space-y-6">
            {}
            <div>
              <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {actions.map((action) => (
                  <button
                    key={action.label}
                    onClick={action.onClick}
                    className={cn(
                      "glass-card rounded-lg p-4 text-left transition-all duration-300 glass-card-hover group",
                      "hover:border-primary/50 active:scale-95"
                    )}
                  >
                    <action.icon
                      className={cn(
                        "h-6 w-6 mb-2 group-hover:scale-110 transition-transform",
                        variant === "blue" && "text-primary",
                        variant === "red" && "text-accent",
                        variant === "cyan" && "text-neon-cyan"
                      )}
                    />
                    <p className="text-sm font-medium text-foreground">{action.label}</p>
                  </button>
                ))}
              </div>
            </div>

            {}
            {children}
          </div>

          {}
          <div className="glass-card rounded-xl p-6 h-fit sticky top-8">
            <div className="flex items-center gap-3 mb-4">
              <div className={cn(
                "flex h-10 w-10 items-center justify-center rounded-lg",
                variant === "blue" && "bg-primary/20",
                variant === "red" && "bg-accent/20",
                variant === "cyan" && "bg-neon-cyan/20"
              )}>
                <Icon className={cn(
                  "h-5 w-5",
                  variant === "blue" && "text-primary",
                  variant === "red" && "text-accent",
                  variant === "cyan" && "text-neon-cyan"
                )} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">Agent Assistant</h3>
                <p className="text-xs text-muted-foreground">Ask me anything</p>
              </div>
            </div>

            {}
            <div className="h-72 overflow-y-auto space-y-3 mb-4 pr-1">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center">
                  <p className="text-sm text-muted-foreground text-center">
                    Start a conversation with the agent...
                  </p>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <div
                    key={i}
                    className={cn(
                      "rounded-lg p-3 text-sm",
                      msg.role === "user"
                        ? "bg-primary/20 text-foreground ml-6"
                        : "bg-secondary/50 text-foreground mr-6"
                    )}
                  >
                    {msg.role === "assistant" && msg.agent && (
                      <p className={cn("text-xs font-medium mb-1",
                        variant === "blue" && "text-primary",
                        variant === "red" && "text-accent",
                        variant === "cyan" && "text-neon-cyan"
                      )}>
                        🤖 {msg.agent}
                      </p>
                    )}
                    <div className="whitespace-pre-wrap text-xs leading-relaxed">{msg.content}</div>
                  </div>
                ))
              )}
              {loading && (
                <div className="bg-secondary/50 rounded-lg p-3 mr-6">
                  <div className="flex gap-1">
                    <span className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Ask the agent..."
                  className="bg-secondary/50 border-border/50 pr-10"
                />
                <button
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                  title="Voice Command"
                >
                  <Mic className="h-4 w-4" />
                </button>
              </div>
              <Button
                onClick={handleSend}
                className={cn(
                  variant === "blue" && "bg-primary hover:bg-primary/90",
                  variant === "red" && "bg-accent hover:bg-accent/90",
                  variant === "cyan" && "bg-neon-cyan hover:bg-neon-cyan/90"
                )}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>

            {}
            <div className="mt-4">
              <p className="text-xs text-muted-foreground mb-2">Try asking:</p>
              <div className="space-y-2">
                {suggestedQueries.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setQuery(suggestion)}
                    className={cn(
                      "block w-full text-left rounded-lg border border-border/50 bg-secondary/30 px-3 py-2 text-xs text-muted-foreground transition-all",
                      variant === "blue" && "hover:border-primary/50 hover:text-primary",
                      variant === "red" && "hover:border-accent/50 hover:text-accent",
                      variant === "cyan" && "hover:border-neon-cyan/50 hover:text-neon-cyan"
                    )}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
