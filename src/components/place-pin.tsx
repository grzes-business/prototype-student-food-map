import { PlaceLogo } from "@/components/place-logo"
import type { Place } from "@/data/places"
import { cn } from "@/lib/utils"

const SURFACE =
  "bg-white shadow-[0_1px_2px_rgba(30,25,15,0.12),0_6px_16px_-4px_rgba(30,25,15,0.28)] ring-1 ring-black/5"

type PlacePinProps = {
  place: Place
  selected: boolean
  active: boolean
  onSelect: () => void
}

export function PlacePin({ place, selected, active, onSelect }: PlacePinProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
      aria-label={`${place.name}: ${place.offers.map((o) => o.title).join(", ")}`}
      aria-pressed={selected}
      className={cn(
        "group relative flex cursor-pointer flex-col items-center outline-none",
        "origin-bottom transition-transform duration-200 ease-out",
        "hover:-translate-y-0.5 focus-visible:-translate-y-0.5",
        selected && "z-10 scale-[1.15]"
      )}
    >
      <span
        className={cn(
          "relative size-11 rounded-full p-[3px] transition-shadow duration-200",
          SURFACE,
          "group-focus-visible:ring-2 group-focus-visible:ring-ring",
          selected && "ring-2 ring-foreground"
        )}
      >
        <PlaceLogo place={place} className="size-full rounded-full" />
        {active && <ActiveDot />}
      </span>
      {/* Tail */}
      <span
        aria-hidden
        className="-mt-1.5 size-2.5 rotate-45 rounded-[2px] bg-white shadow-[2px_2px_3px_-1px_rgba(30,25,15,0.18)]"
      />
    </button>
  )
}

type ClusterPinProps = { count: number; activeCount: number; onSelect: () => void }

export function ClusterPin({ count, activeCount, onSelect }: ClusterPinProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
      aria-label={`Lokale w tym miejscu: ${count}, z trwającą promocją: ${activeCount}. Przybliż`}
      className={cn(
        "relative flex cursor-pointer items-center justify-center rounded-full text-sm font-semibold tabular-nums outline-none",
        "transition-transform duration-200 ease-out hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring",
        SURFACE,
        count >= 10 ? "size-13 text-base" : "size-11"
      )}
    >
      {count}
      {activeCount > 0 && <ActiveDot />}
    </button>
  )
}

function ActiveDot() {
  return (
    <span className="absolute -top-0.5 -right-0.5 flex size-3.5 items-center justify-center rounded-full bg-white">
      <span className="size-2.5 rounded-full bg-emerald-500" />
    </span>
  )
}
