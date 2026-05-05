"use client"

import { useState } from "react"
import useSWR from "swr"
import {
  fetcher,
  postRecommend,
  type ChampionsResponse,
  type RecommendResponse,
} from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { ChampionAvatar } from "@/components/champion-avatar"
import { ChampionPicker } from "@/components/champion-picker"
import { RecommendResult } from "@/components/recommend-result"
import { AlertTriangle, Sparkles, Swords, Users, X } from "lucide-react"
import { cn } from "@/lib/utils"

const MAX_TEAM = 4 // 4 teammates besides the player champion = 5 total
const MAX_ENEMIES = 5

type Slot = string | null

function Slot({
  championId,
  onClear,
  variant = "ally",
  empty,
  onPick,
  excludeIds,
  champions,
}: {
  championId: Slot
  onClear?: () => void
  variant?: "ally" | "enemy" | "self"
  empty?: string
  onPick: (id: string) => void
  excludeIds: string[]
  champions: ChampionsResponse["champions"]
}) {
  const ringColor =
    variant === "enemy"
      ? "ring-destructive/50"
      : variant === "self"
        ? "ring-primary"
        : "ring-accent/50"

  if (!championId) {
    return (
      <ChampionPicker
        champions={champions}
        excludeIds={excludeIds}
        onPick={onPick}
        title={
          variant === "enemy"
            ? "Selecciona un enemigo"
            : variant === "self"
              ? "Selecciona tu campeón"
              : "Selecciona un aliado"
        }
        trigger={
          <button
            type="button"
            className={cn(
              "flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border bg-card/40 text-xs text-muted-foreground transition hover:border-primary/60 hover:bg-card/70 hover:text-foreground",
            )}
          >
            <span className="text-2xl leading-none">+</span>
            <span>{empty ?? "Añadir"}</span>
          </button>
        }
      />
    )
  }

  return (
    <div className="group relative flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-lg border border-border/60 bg-card/60 p-2">
      <ChampionAvatar
        championIdOrName={championId}
        size="lg"
        className={cn("ring-2", ringColor)}
      />
      <span className="line-clamp-1 max-w-full text-center text-xs font-medium">
        {championId}
      </span>
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Quitar"
          className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full border border-border bg-background text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:text-destructive"
        >
          <X className="size-3" />
        </button>
      )}
    </div>
  )
}

export function RecommendForm() {
  const { data: champData, error: champError, isLoading: champLoading } =
    useSWR<ChampionsResponse>("/champions", fetcher)

  const [self, setSelf] = useState<Slot>(null)
  const [allies, setAllies] = useState<Slot[]>(
    Array.from({ length: MAX_TEAM }, () => null),
  )
  const [enemies, setEnemies] = useState<Slot[]>(
    Array.from({ length: MAX_ENEMIES }, () => null),
  )
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<RecommendResponse | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const champions = champData?.champions ?? []
  const allPicked = [
    self,
    ...allies.filter(Boolean),
    ...enemies.filter(Boolean),
  ].filter(Boolean) as string[]

  const setAllyAt = (i: number, id: string | null) =>
    setAllies((prev) => prev.map((v, idx) => (idx === i ? id : v)))
  const setEnemyAt = (i: number, id: string | null) =>
    setEnemies((prev) => prev.map((v, idx) => (idx === i ? id : v)))

  const reset = () => {
    setSelf(null)
    setAllies(Array.from({ length: MAX_TEAM }, () => null))
    setEnemies(Array.from({ length: MAX_ENEMIES }, () => null))
    setResult(null)
    setSubmitError(null)
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!self) {
      setSubmitError("Selecciona tu campeón antes de pedir una recomendación.")
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    setResult(null)
    try {
      const res = await postRecommend({
        champion: self,
        allies: allies.filter(Boolean) as string[],
        enemies: enemies.filter(Boolean) as string[],
      })
      setResult(res)
    } catch (err) {
      setSubmitError((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  if (champError) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="size-4" />
        <AlertTitle>No se pudo cargar el listado de campeones</AlertTitle>
        <AlertDescription>{(champError as Error).message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <section className="space-y-6">
      <header>
        <h2 className="font-serif text-2xl text-primary md:text-3xl">
          Recomendador de build
        </h2>
        <p className="text-sm text-muted-foreground">
          Configura el draft y obtén una build óptima en función de los enemigos.
        </p>
      </header>

      <form onSubmit={onSubmit} className="space-y-5">
        {champLoading ? (
          <div className="grid gap-4 lg:grid-cols-3">
            <Skeleton className="h-48 rounded-lg" />
            <Skeleton className="h-48 rounded-lg lg:col-span-2" />
            <Skeleton className="h-48 rounded-lg lg:col-span-3" />
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-3">
            {/* Tu campeón */}
            <Card className="border-primary/30 bg-card/70 lg:col-span-1">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 font-serif text-base text-primary">
                  <Sparkles className="size-4" />
                  Tu campeón
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mx-auto w-32 sm:w-40">
                  <Slot
                    championId={self}
                    onClear={() => setSelf(null)}
                    variant="self"
                    empty="Tu campeón"
                    onPick={(id) => setSelf(id)}
                    excludeIds={allPicked}
                    champions={champions}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Aliados */}
            <Card className="bg-card/70 lg:col-span-2">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 font-serif text-base text-accent">
                  <Users className="size-4" />
                  Aliados
                  <span className="ml-auto text-xs font-normal text-muted-foreground">
                    {allies.filter(Boolean).length}/{MAX_TEAM}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-4">
                  {allies.map((a, i) => (
                    <Slot
                      key={`ally-${i}`}
                      championId={a}
                      onClear={() => setAllyAt(i, null)}
                      variant="ally"
                      onPick={(id) => setAllyAt(i, id)}
                      excludeIds={allPicked}
                      champions={champions}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Enemigos */}
            <Card className="border-destructive/20 bg-card/70 lg:col-span-3">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 font-serif text-base text-destructive-foreground">
                  <Swords className="size-4 text-destructive" />
                  <span className="text-foreground">Enemigos</span>
                  <span className="ml-auto text-xs font-normal text-muted-foreground">
                    {enemies.filter(Boolean).length}/{MAX_ENEMIES}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2">
                  {enemies.map((e, i) => (
                    <Slot
                      key={`enemy-${i}`}
                      championId={e}
                      onClear={() => setEnemyAt(i, null)}
                      variant="enemy"
                      onPick={(id) => setEnemyAt(i, id)}
                      excludeIds={allPicked}
                      champions={champions}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          {submitError && (
            <Alert variant="destructive" className="sm:mr-auto sm:max-w-md">
              <AlertTriangle className="size-4" />
              <AlertDescription>{submitError}</AlertDescription>
            </Alert>
          )}
          <Button
            type="button"
            variant="ghost"
            onClick={reset}
            disabled={submitting}
          >
            Limpiar
          </Button>
          <Button
            type="submit"
            disabled={submitting || !self}
            className="min-w-44 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {submitting ? "Calculando..." : "Recomendar build"}
          </Button>
        </div>
      </form>

      {result && (
        <div className="pt-2">
          <RecommendResult data={result} />
        </div>
      )}
    </section>
  )
}
