"use client"

import type { CoreItem, RecommendResponse } from "@/lib/api"
import { PRIORITY_LABEL } from "@/lib/api"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChampionAvatar } from "@/components/champion-avatar"
import { ItemIcon } from "@/components/item-icon"
import { Coins, Swords, Shield, Sparkles } from "lucide-react"

function ItemRow({ item }: { item: CoreItem }) {
  return (
    <div className="flex items-start gap-3 rounded-md border border-border/60 bg-background/40 p-3">
      <ItemIcon itemId={item.item_id} size="md" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="truncate text-sm font-semibold text-foreground">
            {item.name}
          </h4>
          <Badge
            variant="outline"
            className="border-primary/40 text-[10px] text-primary"
          >
            {PRIORITY_LABEL[item.priority] ?? `P${item.priority}`}
          </Badge>
          <Badge
            variant="secondary"
            className="bg-secondary/70 text-[10px] font-mono"
          >
            score {item.score.toFixed(2)}
          </Badge>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Coins className="size-3.5 text-primary/80" />
            <span className="font-mono">{item.gold.toLocaleString()}</span>
          </span>
          <span className="font-mono">#{item.item_id}</span>
          {item.breakdown && (
            <span className="hidden sm:inline">
              {Object.entries(item.breakdown)
                .map(([k, v]) => `${k}:${Number(v).toFixed(1)}`)
                .join(" · ")}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export function RecommendResult({ data }: { data: RecommendResponse }) {
  return (
    <div className="space-y-4">
      <Card className="border-primary/30 bg-card/70 backdrop-blur">
        <CardHeader className="flex flex-row items-center gap-4 space-y-0">
          <ChampionAvatar
            championIdOrName={data.champion.name}
            size="xl"
            className="ring-2 ring-primary/60"
          />
          <div className="flex-1">
            <CardTitle className="font-serif text-2xl text-primary">
              {data.champion.name}
            </CardTitle>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {data.champion.roles.map((r) => (
                <Badge key={r} variant="secondary" className="capitalize">
                  {r}
                </Badge>
              ))}
              <Badge
                variant="outline"
                className="border-accent/40 text-accent capitalize"
              >
                {data.enemy_analysis.dominant.replace(/_/g, " ")}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <Stat
            icon={<Swords className="size-4 text-primary" />}
            label="Físico"
            value={data.enemy_analysis.damage_counts.physical}
          />
          <Stat
            icon={<Sparkles className="size-4 text-accent" />}
            label="Mágico"
            value={data.enemy_analysis.damage_counts.magic}
          />
          <Stat
            icon={<Shield className="size-4 text-primary" />}
            label="Híbrido"
            value={data.enemy_analysis.damage_counts.hybrid}
          />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-serif text-primary">
              <Sparkles className="size-4" />
              Build principal
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.core_items.length === 0 && (
              <p className="text-sm text-muted-foreground">Sin items core.</p>
            )}
            {data.core_items.map((it, i) => (
              <ItemRow key={`${it.item_id}-${i}`} item={it} />
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-serif text-accent">
              <Shield className="size-4" />
              Situacionales
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.situational_items.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No se sugieren items situacionales para este draft.
              </p>
            )}
            {data.situational_items.map((it, i) => (
              <ItemRow key={`${it.item_id}-${i}`} item={it} />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: number
}) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-border/60 bg-background/40 p-3">
      <div className="flex size-9 items-center justify-center rounded-md bg-secondary/70">
        {icon}
      </div>
      <div>
        <div className="text-xs uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
        <div className="font-mono text-lg font-semibold text-foreground">
          {value}
        </div>
      </div>
    </div>
  )
}
