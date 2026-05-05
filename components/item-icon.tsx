"use client"

import { useState } from "react"
import { itemIconUrl } from "@/lib/ddragon"
import { cn } from "@/lib/utils"

type Size = "sm" | "md" | "lg"

const sizeMap: Record<Size, string> = {
  sm: "w-10 h-10",
  md: "w-14 h-14",
  lg: "w-20 h-20",
}

type Props = {
  itemId: string
  size?: Size
  className?: string
  alt?: string
}

export function ItemIcon({ itemId, size = "md", className, alt }: Props) {
  const [errored, setErrored] = useState(false)

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-md bg-muted ring-1 ring-border",
        sizeMap[size],
        className,
      )}
    >
      {!errored ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={itemIconUrl(itemId) || "/placeholder.svg"}
          alt={alt ?? `Item ${itemId}`}
          loading="lazy"
          onError={() => setErrored(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-[10px] font-semibold text-muted-foreground">
          #{itemId}
        </div>
      )}
    </div>
  )
}
