"use client"

import useSWR from "swr"
import { API_BASE_URL, fetcher } from "@/lib/api"
import { cn } from "@/lib/utils"

type Health = { status: string }

export function ApiStatus() {
  const { data, error, isLoading } = useSWR<Health>("/health", fetcher, {
    refreshInterval: 30_000,
    shouldRetryOnError: false,
  })

  let label = "Conectando..."
  let color = "bg-muted-foreground"
  if (error) {
    label = "API offline"
    color = "bg-destructive"
  } else if (data?.status === "ok") {
    label = "API ok"
    color = "bg-emerald-500"
  } else if (data?.status === "degraded") {
    label = "DB degradada"
    color = "bg-amber-500"
  } else if (!isLoading && data?.status) {
    label = data.status
    color = "bg-amber-500"
  }

  return (
    <div className="flex items-center gap-2 rounded-full border border-border/60 bg-card/60 px-3 py-1 text-xs text-muted-foreground">
      <span className="relative flex size-2">
        <span
          className={cn(
            "absolute inline-flex h-full w-full animate-ping rounded-full opacity-60",
            color,
          )}
        />
        <span
          className={cn("relative inline-flex size-2 rounded-full", color)}
        />
      </span>
      <span className="font-mono">{label}</span>
      <span className="hidden font-mono text-[10px] text-muted-foreground/70 sm:inline">
        {API_BASE_URL}
      </span>
    </div>
  )
}
