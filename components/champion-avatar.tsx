"use client"

import { useState } from "react"
import { championSquareUrl } from "@/lib/ddragon"
import { cn } from "@/lib/utils"

type Size = "xs" | "sm" | "md" | "lg" | "xl"

const sizeMap: Record<Size, string> = {
  xs: "w-8 h-8",
  sm: "w-10 h-10",
  md: "w-14 h-14",
  lg: "w-20 h-20",
  xl: "w-28 h-28",
}

type Props = {
  championIdOrName: string
  size?: Size
  className?: string
  ring?: boolean
  alt?: string
}

export function ChampionAvatar({
  championIdOrName,
  size = "md",
  className,
  ring = true,
  alt,
}: Props) {
  const [errored, setErrored] = useState(false)
  const initials = championIdOrName.slice(0, 2).toUpperCase()

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-md bg-muted",
        ring && "ring-1 ring-border",
        sizeMap[size],
        className,
      )}
    >
      {!errored ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={championSquareUrl(championIdOrName) || "/placeholder.svg"}
          alt={alt ?? championIdOrName}
          loading="lazy"
          onError={() => setErrored(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-muted-foreground">
          {initials}
        </div>
      )}
    </div>
  )
}
