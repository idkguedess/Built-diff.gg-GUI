import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChampionsGrid } from "@/components/champions-grid"
import { ItemsGrid } from "@/components/items-grid"
import { RecommendForm } from "@/components/recommend-form"
import { ApiStatus } from "@/components/api-status"
import { Sword, Sparkles, Shield } from "lucide-react"

export default function Page() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-8 px-4 py-6 md:px-6 md:py-10">
      <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="relative flex size-10 items-center justify-center rounded-md border border-primary/40 bg-card shadow-[0_0_24px_-6px_var(--primary)]">
            <Sword className="size-5 text-primary" />
          </div>
          <div>
            <h1 className="font-serif text-2xl tracking-wide text-primary md:text-3xl">
              Built-diff
            </h1>
            <p className="text-xs text-muted-foreground md:text-sm">
              Recomendador de builds para League of Legends
            </p>
          </div>
        </div>
        <ApiStatus />
      </header>

      <Tabs defaultValue="recommend" className="gap-6">
        <TabsList className="grid w-full grid-cols-3 bg-card/60 backdrop-blur md:w-auto">
          <TabsTrigger value="recommend" className="gap-1.5">
            <Sparkles className="size-4" />
            <span className="hidden sm:inline">Recomendar</span>
            <span className="sm:hidden">Build</span>
          </TabsTrigger>
          <TabsTrigger value="champions" className="gap-1.5">
            <Shield className="size-4" />
            Campeones
          </TabsTrigger>
          <TabsTrigger value="items" className="gap-1.5">
            <Sword className="size-4" />
            Objetos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="recommend" className="mt-0">
          <RecommendForm />
        </TabsContent>
        <TabsContent value="champions" className="mt-0">
          <ChampionsGrid />
        </TabsContent>
        <TabsContent value="items" className="mt-0">
          <ItemsGrid />
        </TabsContent>
      </Tabs>

      <footer className="mt-auto border-t border-border/40 pt-4 text-center text-xs text-muted-foreground">
        Imágenes proporcionadas por Riot Games — Data Dragon. Esta web no está
        respaldada por Riot Games.
      </footer>
    </main>
  )
}
