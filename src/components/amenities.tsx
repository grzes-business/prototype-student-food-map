import { PawPrint, Vegan, WheatOff, type LucideIcon } from "lucide-react"

import type { Amenities, AmenityKey } from "@/data/places"
import { cn } from "@/lib/utils"

export const AMENITIES: { key: AmenityKey; label: string; icon: LucideIcon }[] = [
  { key: "vegetarian", label: "Vegetarian", icon: Vegan },
  { key: "glutenFree", label: "Gluten-free", icon: WheatOff },
  { key: "petFriendly", label: "Pet-friendly", icon: PawPrint },
]

export function AmenityFilters({
  selected,
  counts,
  onToggle,
}: {
  selected: AmenityKey[]
  counts: Record<AmenityKey, number>
  onToggle: (key: AmenityKey) => void
}) {
  return (
    <div role="group" aria-label="Filters" className="flex flex-wrap gap-1.5">
      {AMENITIES.map(({ key, label, icon: Icon }) => {
        const on = selected.includes(key)
        return (
          <button
            key={key}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(key)}
            className={cn(
              "flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-medium outline-none",
              "shadow-[0_8px_24px_-12px_rgba(30,25,15,0.3)] ring-1 ring-black/5 backdrop-blur-md transition-colors",
              "focus-visible:ring-2 focus-visible:ring-ring",
              on
                ? "bg-foreground text-background"
                : "bg-background/90 text-foreground hover:bg-background"
            )}
          >
            <Icon className="size-4" />
            {label}
            <span className={cn("tabular-nums", on ? "opacity-70" : "text-muted-foreground")}>
              {counts[key]}
            </span>
          </button>
        )
      })}
    </div>
  )
}

const STATUS: Record<AmenityKey, { yes: string; no: string }> = {
  vegetarian: { yes: "Options available", no: "None available" },
  glutenFree: { yes: "Options available", no: "None available" },
  petFriendly: { yes: "Yes", no: "No" },
}

export function AmenityList({ amenities }: { amenities: Amenities }) {
  return (
    <section>
      <dl className="grid gap-1.5 text-sm">
        {AMENITIES.map(({ key, label, icon: Icon }) => {
          const value = amenities[key]
          return (
            <div key={key} className="flex items-center gap-2">
              <Icon
                className={cn("size-4", value ? "text-emerald-700" : "text-muted-foreground")}
              />
              <dt>{label}</dt>
              <dd
                className={cn(
                  "ml-auto",
                  value === null ? "text-muted-foreground" : "font-medium",
                  value && "text-emerald-700"
                )}
              >
                {value === null ? "No information" : value ? STATUS[key].yes : STATUS[key].no}
              </dd>
            </div>
          )
        })}
      </dl>
      {amenities.glutenFree && (
        <p className="mt-2 text-xs text-muted-foreground">
          If you have an allergy or coeliac disease, check with staff before ordering.
        </p>
      )}
    </section>
  )
}
