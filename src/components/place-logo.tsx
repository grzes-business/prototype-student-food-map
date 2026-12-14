import { Beer, Coffee, Sandwich, Utensils, type LucideIcon } from "lucide-react"

import type { Category, Place } from "@/data/places"
import { cn } from "@/lib/utils"

const CATEGORY_ICON: Record<Category, LucideIcon> = {
  RESTAURACJA: Utensils,
  BAR: Beer,
  FAST_FOOD: Sandwich,
  KAWIARNIA: Coffee,
}

/** Venue logo, or an icon for its category when we don't have one. */
export function PlaceLogo({ place, className }: { place: Place; className?: string }) {
  if (place.logo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={place.logo}
        alt=""
        draggable={false}
        className={cn("shrink-0 bg-white object-cover", className)}
      />
    )
  }
  const Icon = CATEGORY_ICON[place.category]
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center bg-[#EFE9DC] text-[#6B6252]",
        className
      )}
    >
      <Icon className="size-[45%]" strokeWidth={2} />
    </span>
  )
}
