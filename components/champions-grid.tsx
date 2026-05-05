"use client"

import { useMemo, useState } from "react"
import useSWR from "swr"
import {
  ARCHETYPE_LABEL,
  DAMAGE_PROFILE_LABEL,
  fetcher,
  type Champion,
  type ChampionsResponse,
} from "@/lib/api"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { ChampionAvatar } from "@/components/champion-avatar"
import { ChampionDetailDialog } from "@/components/champion-detail-dialog"
import { Search, AlertTriangle } from "lucide-react"

export function ChampionsGrid() {
  const { data, error, isLoading } = useSWR<ChampionsResponse>(
    "/champions",
    fetcher,
  )
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<Champion | null>(null)

  const filtered = useMemo(() => {
    if (!data?.champions) return []
    const q = query.trim().toLowerCase()
    if (!q) return data.champions
    return data.champions.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.champion_id.toLowerCase().includes(q),
    )
  }, [data, query])

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-serif text-2xl text-primary md:text-3xl">
            Campeones
          </h2>
          <p className="text-sm text-muted-foreground">
            {data ? `${data.count} campeones disponibles` : "Cargando catálogo..."}
          </p>
        </div>
        <div className="relative w-full md:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar campeón..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </header>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="size-4" />
          <AlertTitle>No se pudo cargar el listado</AlertTitle>
          <AlertDescription>
            {(error as Error).message}. Comprueba que la API está corriendo en{" "}
            <code className="font-mono text-xs">
              {process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}
            </code>
            .
          </AlertDescription>
        </Alert>
      )}

      {isLoading && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-lg" />
          ))}
        </div>
      )}

      {!isLoading && !error && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filtered.map((c) => (
            <button
              type="button"
              key={c.champion_id}
              onClick={() => setSelected(c)}
              className="group flex flex-col items-center gap-2 rounded-lg border border-border/60 bg-card/60 p-3 text-left backdrop-blur transition hover:-translate-y-0.5 hover:border-primary/50 hover:bg-card hover:shadow-[0_0_0_1px_var(--primary)]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChampionAvatar
                championIdOrName={c.champion_id}
                size="lg"
                className="ring-2 ring-primary/30 transition group-hover:ring-primary/70"
              />
              <div className="flex flex-col items-center text-center">
                <h3 className="text-sm font-semibold leading-tight text-foreground">
                  {c.name}
                </h3>
                <div className="mt-1 flex flex-wrap items-center justify-center gap-1">
                  <Badge
                    variant="secondary"
                    className="bg-secondary/70 text-[10px]"
                  >
                    {ARCHETYPE_LABEL[c.archetype] ?? `Arch ${c.archetype}`}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="border-accent/40 text-[10px] text-accent"
                  >
                    {DAMAGE_PROFILE_LABEL[c.damage_profile] ??
                      `DP ${c.damage_profile}`}
                  </Badge>
                </div>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="col-span-full py-12 text-center text-muted-foreground">
              No se encontraron campeones para “{query}”.
            </p>
          )}
        </div>
      )}

      <ChampionDetailDialog
        champion={selected}
        open={!!selected}
        onOpenChange={(o) => !o && setSelected(null)}
      />
    </section>
  )
}
