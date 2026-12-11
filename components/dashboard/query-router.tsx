"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send, Zap, Bot, Download } from "lucide-react"
import { exportToCSV } from "@/lib/utils/csv-export"
import { useStore } from "@/lib/data/store"
import { routeQuery } from "@/lib/utils/agent-router"
import { cn } from "@/lib/utils"
import { ChartOverlay } from "@/components/ui/chart-overlay"
import type { ChartData } from "@/lib/utils/agent-router"

const suggestions = [
  "Show students with GPA above 8",
  "Show students with attendance below 75%",
  "Compare pass percentage across departments",
  "How many faculty members are there?",
]

interface Message {
  role: "user" | "assistant"
  content: string
  agent?: string
  data?: any[]
}

interface QueryRouterProps {
  onQuery?: (query: string) => void
}

export function QueryRouter({ onQuery }: QueryRouterProps) {
  const { students, faculty, courses, attendance } = useStore()
  const [query, setQuery] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [chartData, setChartData] = useState<ChartData | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSubmit = async () => {
    const q = query.trim()
    if (!q || isProcessing) return

    setQuery("")
    setMessages(prev => [...prev, { role: "user", content: q }])
    setIsProcessing(true)
    onQuery?.(q)

    try {
      const result = await routeQuery(q, { students, faculty, courses, attendance })
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: result.response, 
        agent: result.agent,
        data: result.data
      }])
      if (result.chartData) setChartData(result.chartData)
    } catch {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "⚠️ Unable to reach AI service. Please ensure Ollama is running (`ollama serve`).",
        agent: "System",
      }])
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <>
      {chartData && <ChartOverlay chartData={chartData} onClose={() => setChartData(null)} />}
      <div className="glass-card rounded-xl p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/20 glow-blue">
          <Zap className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground">Square Pilot</h3>
          <p className="text-xs text-muted-foreground">
            
          </p>
        </div>
      </div>

      {}
      {messages.length > 0 && (
        <div className="mt-4 max-h-52 overflow-y-auto space-y-2 pr-1">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={cn(
                "rounded-lg px-3 py-2 text-xs leading-relaxed",
                msg.role === "user"
                  ? "bg-primary/10 border border-primary/20 text-foreground ml-8"
                  : "bg-secondary/50 border border-border/30 text-foreground mr-4"
              )}
            >
              {msg.role === "assistant" && msg.agent && (
                <p className="text-[10px] uppercase tracking-wider font-bold text-primary mb-1 flex items-center gap-1">
                  <Bot className="h-3 w-3" />
                  {msg.agent}
                </p>
              )}
              <div className="whitespace-pre-wrap">{msg.content}</div>
              {msg.data && msg.data.length > 0 && (
                <div className="mt-3 pt-3 border-t border-border/30">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => exportToCSV(msg.data!, `query_results_${i}.csv`)}
                    className="h-8 text-[10px] gap-2 bg-primary/5 hover:bg-primary/10 border-primary/20"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Full Results ({msg.data.length} records)
                  </Button>
                </div>
              )}
            </div>
          ))}
          {isProcessing && (
            <div className="bg-secondary/50 border border-border/30 rounded-lg px-3 py-2 mr-4">
              <div className="flex gap-1 items-center">
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      )}

      {}
      <div className={cn("flex gap-2", messages.length > 0 ? "mt-3" : "mt-6")}>
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder="Ask Square Pilot ...  "
          className="bg-secondary/50 border-border/50 focus:border-primary focus:ring-primary"
          disabled={isProcessing}
        />
        <Button
          onClick={handleSubmit}
          disabled={isProcessing || !query.trim()}
          className="bg-primary hover:bg-primary/90 glow-blue shrink-0"
        >
          {isProcessing ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </div>

      {}
      {messages.length === 0 && (
        <div className="mt-4">
          <p className="text-xs text-muted-foreground mb-2">Suggestions:</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => setQuery(suggestion)}
                className="rounded-full border border-border/50 bg-secondary/30 px-3 py-1 text-xs text-muted-foreground transition-all hover:border-primary/50 hover:text-primary"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
    </>
  )
}
