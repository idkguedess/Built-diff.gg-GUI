"use client"

import useSWR from "swr"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ARCHETYPE_LABEL,
  DAMAGE_PROFILE_LABEL,
  type Champion,
} from "@/lib/api"
import {
  championSplashUrl,
  cleanDescription,
  fetchChampionDetail,
  spellIconUrl,
  passiveIconUrl,
  type DDragonChampionDetail,
} from "@/lib/ddragon"
import {
  Heart,
  Droplet,
  Shield,
  Sparkles,
  Sword,
  Wind,
  Crosshair,
  Activity,
} from "lucide-react"

type Props = {
  champion: Champion | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ChampionDetailDialog({ champion, open, onOpenChange }: Props) {
  const { data, isLoading } = useSWR<DDragonChampionDetail | null>(
    champion ? ["ddragon-champion", champion.champion_id] : null,
    () => fetchChampionDetail(champion!.champion_id),
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl gap-0 overflow-hidden p-0">
        {champion && (
          <>
            {/* Splash header */}
            <div className="relative h-44 w-full overflow-hidden md:h-56">
              <img
                src={championSplashUrl(champion.champion_id) || "/placeholder.svg"}
                alt={`${champion.name} splash art`}
                className="h-full w-full object-cover object-top"
                crossOrigin="anonymous"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card via-card/70 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex flex-col gap-1">
                <DialogHeader className="space-y-1 text-left">
                  <DialogTitle className="font-serif text-2xl tracking-wide text-primary md:text-3xl">
                    {data?.name ?? champion.name}
                  </DialogTitle>
                  {data?.title && (
                    <DialogDescription className="text-sm italic text-foreground/80">
                      {data.title}
                    </DialogDescription>
                  )}
                </DialogHeader>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="secondary" className="bg-secondary/80">
                    {ARCHETYPE_LABEL[champion.archetype] ??
                      `Arch ${champion.archetype}`}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="border-accent/40 text-accent"
                  >
                    {DAMAGE_PROFILE_LABEL[champion.damage_profile] ??
                      `DP ${champion.damage_profile}`}
                  </Badge>
                  {data?.tags?.map((t) => (
                    <Badge key={t} variant="outline" className="border-border/60">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-6 p-5">
                {/* Identity row */}
                <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                  <Stat
                    label="ID"
                    value={champion.champion_id}
                    mono
                  />
                  <Stat
                    label="Recurso"
                    value={data?.partype || "—"}
                  />
                  <Stat
                    label="Archetype"
                    value={String(champion.archetype)}
                    mono
                  />
                  <Stat
                    label="Damage profile"
                    value={String(champion.damage_profile)}
                    mono
                  />
                </div>

                {/* Stats from DDragon */}
                <section>
                  <SectionTitle>Estadísticas base</SectionTitle>
                  {isLoading && (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {Array.from({ length: 9 }).map((_, i) => (
                        <Skeleton key={i} className="h-12 rounded-md" />
                      ))}
                    </div>
                  )}
                  {!isLoading && data?.stats && (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      <StatBox
                        icon={<Heart className="size-4 text-destructive" />}
                        label="Vida"
                        base={data.stats.hp}
                        per={data.stats.hpperlevel}
                      />
                      <StatBox
                        icon={<Droplet className="size-4 text-accent" />}
                        label={data.partype || "Maná"}
                        base={data.stats.mp}
                        per={data.stats.mpperlevel}
                      />
                      <StatBox
                        icon={<Sword className="size-4 text-primary" />}
                        label="Daño"
                        base={data.stats.attackdamage}
                        per={data.stats.attackdamageperlevel}
                      />
                      <StatBox
                        icon={<Activity className="size-4 text-primary" />}
                        label="Vel. ataque"
                        base={data.stats.attackspeed}
                        per={data.stats.attackspeedperlevel}
                        suffix="%"
                        perIsPct
                      />
                      <StatBox
                        icon={<Shield className="size-4 text-foreground/70" />}
                        label="Armadura"
                        base={data.stats.armor}
                        per={data.stats.armorperlevel}
                      />
                      <StatBox
                        icon={<Sparkles className="size-4 text-accent" />}
                        label="Resist. mág."
                        base={data.stats.spellblock}
                        per={data.stats.spellblockperlevel}
                      />
                      <StatBox
                        icon={<Wind className="size-4 text-foreground/70" />}
                        label="Velocidad"
                        base={data.stats.movespeed}
                      />
                      <StatBox
                        icon={<Crosshair className="size-4 text-foreground/70" />}
                        label="Rango"
                        base={data.stats.attackrange}
                      />
                      <StatBox
                        icon={<Heart className="size-4 text-destructive/70" />}
                        label="Regen. vida"
                        base={data.stats.hpregen}
                        per={data.stats.hpregenperlevel}
                      />
                    </div>
                  )}
                </section>

                {/* Info bars */}
                {data?.info && (
                  <section>
                    <SectionTitle>Perfil de Riot</SectionTitle>
                    <div className="space-y-2">
                      <InfoBar label="Ataque" value={data.info.attack} />
                      <InfoBar label="Defensa" value={data.info.defense} />
                      <InfoBar label="Magia" value={data.info.magic} />
                      <InfoBar label="Dificultad" value={data.info.difficulty} />
                    </div>
                  </section>
                )}

                {/* Passive */}
                {data?.passive && (
                  <section>
                    <SectionTitle>Pasiva</SectionTitle>
                    <div className="flex gap-3 rounded-md border border-border/60 bg-card/40 p-3">
                      <img
                        src={passiveIconUrl(data.passive.image.full) || "/placeholder.svg"}
                        alt={data.passive.name}
                        className="size-12 shrink-0 rounded border border-primary/40"
                        crossOrigin="anonymous"
                      />
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-foreground">
                          {data.passive.name}
                        </h4>
                        <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                          {cleanDescription(data.passive.description)}
                        </p>
                      </div>
                    </div>
                  </section>
                )}

                {/* Spells */}
                {data?.spells && data.spells.length > 0 && (
                  <section>
                    <SectionTitle>Habilidades</SectionTitle>
                    <div className="space-y-2">
                      {data.spells.map((s, i) => (
                        <div
                          key={s.id}
                          className="flex gap-3 rounded-md border border-border/60 bg-card/40 p-3"
                        >
                          <div className="flex flex-col items-center gap-1">
                            <img
                              src={spellIconUrl(s.image.full) || "/placeholder.svg"}
                              alt={s.name}
                              className="size-12 shrink-0 rounded border border-border/60"
                              crossOrigin="anonymous"
                            />
                            <span className="font-mono text-[10px] text-primary">
                              {["Q", "W", "E", "R"][i] ?? ""}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-semibold text-foreground">
                                {s.name}
                              </h4>
                              <span className="text-[10px] text-muted-foreground">
                                CD {s.cooldownBurn}s · Coste {s.costBurn} · Rango{" "}
                                {s.rangeBurn}
                              </span>
                            </div>
                            <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                              {cleanDescription(s.description)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Lore */}
                {data?.lore && (
                  <section>
                    <SectionTitle>Historia</SectionTitle>
                    <p className="whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                      {data.lore}
                    </p>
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

function Stat({
  label,
  value,
  mono,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="rounded-md border border-border/60 bg-card/40 p-2">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className={mono ? "font-mono text-sm" : "text-sm font-medium"}>
        {value}
      </div>
    </div>
  )
}

function StatBox({
  icon,
  label,
  base,
  per,
  suffix = "",
  perIsPct,
}: {
  icon: React.ReactNode
  label: string
  base: number
  per?: number
  suffix?: string
  perIsPct?: boolean
}) {
  return (
    <div className="rounded-md border border-border/60 bg-card/40 p-2">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <div className="mt-0.5 font-mono text-sm">
        {Number.isInteger(base) ? base : base.toFixed(2)}
        {suffix}
      </div>
      {typeof per === "number" && per > 0 && (
        <div className="font-mono text-[10px] text-primary/80">
          +{perIsPct ? (per * 100).toFixed(1) + "%" : per} / nivel
        </div>
      )}
    </div>
  )
}

function InfoBar({ label, value }: { label: string; value: number }) {
  const pct = Math.max(0, Math.min(10, value)) * 10
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono text-foreground">{value}/10</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-secondary/40">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
