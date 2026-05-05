"use client"

import { useMemo, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ChampionAvatar } from "@/components/champion-avatar"
import type { Champion } from "@/lib/api"
import { Plus, Search } from "lucide-react"
import { cn } from "@/lib/utils"

type Props = {
  champions: Champion[]
  /** Disable champion ids that are already picked elsewhere. */
  excludeIds?: string[]
  /** Called with the picked champion identifier (we use champion_id). */
  onPick: (championId: string) => void
  trigger?: React.ReactNode
  title?: string
}

export function ChampionPicker({
  champions,
  excludeIds = [],
  onPick,
  trigger,
  title = "Selecciona un campeón",
}: Props) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return champions
      .filter((c) => !q || c.name.toLowerCase().includes(q))
      .slice(0, 200)
  }, [champions, query])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="sm" className="gap-1">
            <Plus className="size-4" />
            Añadir
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-primary">{title}</DialogTitle>
        </DialogHeader>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            autoFocus
            placeholder="Buscar..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="max-h-[60vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {filtered.map((c) => {
              const disabled = excludeIds.includes(c.champion_id)
              return (
                <button
                  key={c.champion_id}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onPick(c.champion_id)
                    setOpen(false)
                    setQuery("")
                  }}
                  className={cn(
                    "group flex flex-col items-center gap-1 rounded-md border border-border/60 bg-card/60 p-2 text-center transition",
                    disabled
                      ? "cursor-not-allowed opacity-40"
                      : "hover:-translate-y-0.5 hover:border-primary/60 hover:bg-card",
                  )}
                >
                  <ChampionAvatar
                    championIdOrName={c.champion_id}
                    size="md"
                    className="ring-1 ring-border group-hover:ring-primary/60"
                  />
                  <span className="line-clamp-1 text-xs font-medium">
                    {c.name}
                  </span>
                </button>
              )
            })}
          </div>
          {filtered.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Sin resultados.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
