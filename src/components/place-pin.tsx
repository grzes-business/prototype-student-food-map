import { cn } from "@/lib/utils"
import type { Place } from "@/data/places"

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
      aria-label={`${place.name}: ${place.offer.title}`}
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
          "relative size-11 rounded-full bg-white p-[3px]",
          "shadow-[0_1px_2px_rgba(30,25,15,0.12),0_6px_16px_-4px_rgba(30,25,15,0.28)]",
          "ring-1 ring-black/5 transition-shadow duration-200",
          "group-focus-visible:ring-2 group-focus-visible:ring-ring",
          selected && "ring-2 ring-foreground"
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={place.logo}
          alt=""
          draggable={false}
          className="size-full rounded-full object-cover"
        />
        {active && (
          <span className="absolute -top-0.5 -right-0.5 flex size-3.5 items-center justify-center rounded-full bg-white">
            <span className="size-2.5 rounded-full bg-emerald-500" />
          </span>
        )}
      </span>
      {/* Tail */}
      <span
        aria-hidden
        className="-mt-1.5 size-2.5 rotate-45 rounded-[2px] bg-white shadow-[2px_2px_3px_-1px_rgba(30,25,15,0.18)]"
      />
    </button>
  )
}
