"use client"

import useSWR from "swr"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  PRIORITY_LABEL,
  SUBCLASS_LABEL,
  type Item as ApiItem,
} from "@/lib/api"
import {
  cleanDescription,
  fetchItemsDictionary,
  itemIconUrl,
  type DDragonItem,
} from "@/lib/ddragon"
import { Coins, ArrowRight } from "lucide-react"

type Props = {
  item: ApiItem | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ItemDetailDialog({ item, open, onOpenChange }: Props) {
  // Cache the dictionary across the app — SWR keys it the same everywhere.
  const { data: dict, isLoading } = useSWR<Record<string, DDragonItem>>(
    open ? "ddragon-items" : null,
    fetchItemsDictionary,
    { revalidateOnFocus: false, dedupingInterval: 60_000 * 60 },
  )

  const detail = item && dict ? dict[item.item_id] : null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl gap-0 overflow-hidden p-0">
        {item && (
          <>
            <div className="flex items-start gap-4 border-b border-border/60 bg-card/60 p-5">
              <img
                src={itemIconUrl(item.item_id) || "/placeholder.svg"}
                alt={item.name}
                className="size-20 shrink-0 rounded-md border border-primary/40 bg-secondary/30 object-cover"
                crossOrigin="anonymous"
              />
              <div className="min-w-0 flex-1">
                <DialogHeader className="space-y-1 text-left">
                  <DialogTitle className="font-serif text-xl tracking-wide text-primary md:text-2xl">
                    {item.name}
                  </DialogTitle>
                </DialogHeader>
                {detail?.plaintext && (
                  <p className="mt-1 text-xs italic text-muted-foreground">
                    {detail.plaintext}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <Badge
                    variant="outline"
                    className="border-primary/40 text-primary"
                  >
                    {PRIORITY_LABEL[item.priority] ?? `P${item.priority}`}
                  </Badge>
                  <Badge variant="secondary" className="bg-secondary/70">
                    {SUBCLASS_LABEL[item.subclass] ?? `Subclass ${item.subclass}`}
                  </Badge>
                  <span className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-card/40 px-2 py-0.5 text-xs">
                    <Coins className="size-3.5 text-primary/80" />
                    <span className="font-mono">
                      {item.gold.toLocaleString()}
                    </span>
                  </span>
                  <span className="rounded-md border border-border/60 bg-card/40 px-2 py-0.5 font-mono text-xs">
                    #{item.item_id}
                  </span>
                </div>
              </div>
            </div>

            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-5 p-5">
                {/* Stats */}
                <section>
                  <SectionTitle>Estadísticas</SectionTitle>
                  {isLoading && !detail && (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <Skeleton key={i} className="h-12 rounded-md" />
                      ))}
                    </div>
                  )}
                  {detail?.stats && Object.keys(detail.stats).length > 0 ? (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {Object.entries(detail.stats).map(([k, v]) => (
                        <div
                          key={k}
                          className="rounded-md border border-border/60 bg-card/40 p-2"
                        >
                          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            {prettifyStatKey(k)}
                          </div>
                          <div className="mt-0.5 font-mono text-sm text-foreground">
                            {formatStatValue(k, v)}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    !isLoading && (
                      <p className="text-xs text-muted-foreground">
                        Este objeto no expone stats numéricas en Data Dragon.
                      </p>
                    )
                  )}
                </section>

                {/* Description */}
                {detail?.description && (
                  <section>
                    <SectionTitle>Descripción</SectionTitle>
                    <p className="whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                      {cleanDescription(detail.description)}
                    </p>
                  </section>
                )}

                {/* Gold breakdown */}
                {detail?.gold && (
                  <section>
                    <SectionTitle>Coste</SectionTitle>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <CostBox label="Total" value={detail.gold.total} />
                      <CostBox label="Combine" value={detail.gold.base} />
                      <CostBox label="Reventa" value={detail.gold.sell} />
                    </div>
                  </section>
                )}

                {/* Recipe */}
                {detail && (detail.from?.length || detail.into?.length) && (
                  <section>
                    <SectionTitle>Receta</SectionTitle>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {detail.from && detail.from.length > 0 && (
                        <RecipeRow
                          label="Construido con"
                          ids={detail.from}
                          dict={dict || {}}
                        />
                      )}
                      {detail.into && detail.into.length > 0 && (
                        <RecipeRow
                          label="Construye en"
                          ids={detail.into}
                          dict={dict || {}}
                        />
                      )}
                    </div>
                  </section>
                )}

                {/* Tags */}
                {detail?.tags && detail.tags.length > 0 && (
                  <section>
                    <SectionTitle>Etiquetas</SectionTitle>
                    <div className="flex flex-wrap gap-1.5">
                      {detail.tags.map((t) => (
                        <Badge
                          key={t}
                          variant="outline"
                          className="border-border/60 text-[10px]"
                        >
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </ScrollArea>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-2 font-serif text-sm uppercase tracking-widest text-primary">
      {children}
    </h3>
  )
}

function CostBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-border/60 bg-card/40 p-2 text-center">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="mt-0.5 inline-flex items-center gap-1 font-mono text-sm">
        <Coins className="size-3.5 text-primary/80" />
        {value.toLocaleString()}
      </div>
    </div>
  )
}

function RecipeRow({
  label,
  ids,
  dict,
}: {
  label: string
  ids: string[]
  dict: Record<string, DDragonItem>
}) {
  return (
    <div className="rounded-md border border-border/60 bg-card/40 p-3">
      <div className="mb-2 flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
        <ArrowRight className="size-3" />
        {label}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {ids.map((id) => {
          const it = dict[id]
          return (
            <div
              key={id}
              title={it?.name || id}
              className="flex items-center gap-1.5 rounded-md border border-border/60 bg-card/60 px-2 py-1"
            >
              <img
                src={itemIconUrl(id) || "/placeholder.svg"}
                alt={it?.name || `Item ${id}`}
                className="size-7 rounded-sm border border-border/60"
                crossOrigin="anonymous"
              />
              <span className="max-w-[10rem] truncate text-xs">
                {it?.name || `#${id}`}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// --- Helpers -------------------------------------------------------------

const STAT_LABELS: Record<string, string> = {
  FlatHPPoolMod: "Vida",
  FlatMPPoolMod: "Maná",
  FlatHPRegenMod: "Regen. vida",
  FlatMPRegenMod: "Regen. maná",
  FlatArmorMod: "Armadura",
  FlatSpellBlockMod: "Resist. mág.",
  FlatPhysicalDamageMod: "AD",
  FlatMagicDamageMod: "AP",
  FlatMovementSpeedMod: "Vel. mov.",
  FlatCritChanceMod: "Prob. crítico",
  PercentAttackSpeedMod: "Vel. ataque",
  PercentMovementSpeedMod: "Vel. mov. %",
  PercentLifeStealMod: "Robo de vida",
  PercentSpellVampMod: "Robo de hechizo",
  FlatCritDamageMod: "Daño crítico",
  PercentArmorMod: "Armadura %",
  PercentMagicResistMod: "Resist. mág. %",
}

function prettifyStatKey(k: string): string {
  if (STAT_LABELS[k]) return STAT_LABELS[k]
  return k.replace(/(Flat|Percent|Mod)/g, "").replace(/([A-Z])/g, " $1").trim()
}

function formatStatValue(k: string, v: number): string {
  if (k.startsWith("Percent")) return `${(v * 100).toFixed(0)}%`
  return Number.isInteger(v) ? `+${v}` : `+${v.toFixed(2)}`
}
