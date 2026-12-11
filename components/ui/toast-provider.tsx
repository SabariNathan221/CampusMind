"use client"

import { createContext, useContext, useState, useCallback, ReactNode } from "react"
import { CheckCircle, AlertCircle, Info, X } from "lucide-react"
import { cn } from "@/lib/utils"

type ToastType = "success" | "error" | "info" | "warning"

interface Toast {
  id: string
  message: string
  type: ToastType
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const toast = useCallback((message: string, type: ToastType = "success") => {
    const id = String(Date.now())
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3500)
  }, [])

  const remove = (id: string) => setToasts(prev => prev.filter(t => t.id !== id))

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        {toasts.map(t => (
          <div
            key={t.id}
            className={cn(
              "flex items-center gap-3 rounded-xl border px-4 py-3 shadow-xl pointer-events-auto",
              "animate-in slide-in-from-bottom-5 fade-in duration-300",
              "bg-[oklch(0.14_0.015_260)]",
              t.type === "success" && "border-green-500/40 text-green-400",
              t.type === "error" && "border-red-500/40 text-red-400",
              t.type === "warning" && "border-yellow-500/40 text-yellow-400",
              t.type === "info" && "border-blue-500/40 text-blue-400",
            )}
          >
            {t.type === "success" && <CheckCircle className="h-5 w-5 shrink-0" />}
            {t.type === "error" && <AlertCircle className="h-5 w-5 shrink-0" />}
            {t.type === "warning" && <AlertCircle className="h-5 w-5 shrink-0" />}
            {t.type === "info" && <Info className="h-5 w-5 shrink-0" />}
            <p className="flex-1 text-sm text-foreground">{t.message}</p>
            <button
              onClick={() => remove(t.id)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error("useToast must be used within ToastProvider")
  return ctx
}
