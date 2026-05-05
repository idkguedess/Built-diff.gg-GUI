"use client"

import { useMemo, useState } from "react"
import useSWR from "swr"
import {
  fetcher,
  PRIORITY_LABEL,
  SUBCLASS_LABEL,
  type Item,
  type ItemsResponse,
} from "@/lib/api"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ItemIcon } from "@/components/item-icon"
import { ItemDetailDialog } from "@/components/item-detail-dialog"
import { Coins, Search, AlertTriangle } from "lucide-react"

export function ItemsGrid() {
  const { data, error, isLoading } = useSWR<ItemsResponse>("/items", fetcher)
  const [query, setQuery] = useState("")
  const [priority, setPriority] = useState<string>("all")
  const [selected, setSelected] = useState<Item | null>(null)

  const filtered = useMemo(() => {
    if (!data?.items) return []
    const q = query.trim().toLowerCase()
    return data.items.filter((it) => {
      const matchesQuery =
        !q ||
        it.name.toLowerCase().includes(q) ||
        it.item_id.toLowerCase().includes(q)
      const matchesPriority =
        priority === "all" || String(it.priority) === priority
      return matchesQuery && matchesPriority
    })
  }, [data, query, priority])

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-serif text-2xl text-primary md:text-3xl">
            Objetos
          </h2>
          <p className="text-sm text-muted-foreground">
            {data ? `${data.count} objetos en la base de datos` : "Cargando arsenal..."}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center md:max-w-md">
          <Select value={priority} onValueChange={setPriority}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="Prioridad" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toda prioridad</SelectItem>
              <SelectItem value="1">Early</SelectItem>
              <SelectItem value="2">Mid</SelectItem>
              <SelectItem value="3">Late</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar objeto..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      </header>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="size-4" />
          <AlertTitle>No se pudo cargar el listado</AlertTitle>
          <AlertDescription>{(error as Error).message}.</AlertDescription>
        </Alert>
      )}

      {isLoading && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      )}

      {!isLoading && !error && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((it) => (
            <button
              type="button"
              key={it.item_id}
              onClick={() => setSelected(it)}
              className="flex items-center gap-3 rounded-lg border border-border/60 bg-card/60 p-3 text-left backdrop-blur transition hover:border-primary/50 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ItemIcon itemId={it.item_id} size="md" />
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-sm font-semibold text-foreground">
                    {it.name}
                  </h3>
                  <Badge
                    variant="outline"
                    className="shrink-0 border-primary/40 text-[10px] text-primary"
                  >
                    {PRIORITY_LABEL[it.priority] ?? `P${it.priority}`}
                  </Badge>
                </div>
                <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Coins className="size-3.5 text-primary/80" />
                    <span className="font-mono">{it.gold.toLocaleString()}</span>
                  </span>
                  <span className="font-mono">#{it.item_id}</span>
                  <span className="hidden sm:inline">
                    {SUBCLASS_LABEL[it.subclass] ?? `Subclass ${it.subclass}`}
                  </span>
                </div>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="col-span-full py-12 text-center text-muted-foreground">
              No se encontraron objetos con esos filtros.
            </p>
          )}
        </div>
      )}

      <ItemDetailDialog
        item={selected}
        open={!!selected}
        onOpenChange={(o) => !o && setSelected(null)}
      />
    </section>
  )
}
