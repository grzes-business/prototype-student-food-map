import type { Place } from "@/data/places"
import { crowdToday, type CrowdLevel } from "@/lib/crowd"
import { cn } from "@/lib/utils"

const LEVEL: Record<CrowdLevel, { now: string; label: string; dot: string }> = {
  quiet: { now: "Usually quiet at this time", label: "quiet", dot: "bg-emerald-500" },
  moderate: { now: "Usually moderately busy at this time", label: "moderately busy", dot: "bg-amber-500" },
  busy: { now: "Usually busy at this time", label: "busy", dot: "bg-red-500" },
}

const hh = (hour: number) => `${hour % 24}:00`

export function CrowdChart({ place, now }: { place: Place; now: Date }) {
  const { hours, currentHour, busy } = crowdToday(place, now)
  const current = hours.find((h) => h.hour === currentHour)

  return (
    <section>
      <div className="flex items-center gap-2 text-sm font-medium">
        {current && <span className={cn("size-2 rounded-full", LEVEL[current.level].dot)} />}
        {hours.length === 0
          ? "Closed today"
          : current
            ? LEVEL[current.level].now
            : "Outside opening hours"}
      </div>
      {hours.length > 0 && (
        <>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {busy.length > 0
              ? `Peak hours today: ${busy.map(([a, b]) => `${hh(a)}–${hh(b)}`).join(", ")}`
              : "No clear peak hours today"}
          </p>
          <ol className="mt-2 flex h-12 items-end gap-[3px]" aria-label="Estimated busyness throughout the day">
            {hours.map(({ hour, load, level }) => (
              <li
                key={hour}
                title={`${hh(hour)}: ${LEVEL[level].label}`}
                className={cn(
                  "min-w-0 flex-1 rounded-t-[3px]",
                  hour === currentHour ? "bg-foreground" : "bg-[#DDD5C5]"
                )}
                style={{ height: `${Math.max(8, load * 100)}%` }}
              >
                <span className="sr-only">
                  {hh(hour)}: {LEVEL[level].label}
                </span>
              </li>
            ))}
          </ol>
          <div aria-hidden className="mt-1 flex gap-[3px] text-[10px] text-muted-foreground tabular-nums">
            {hours.map(({ hour }, i) => (
              <span key={hour} className="min-w-0 flex-1 overflow-visible text-center whitespace-nowrap">
                {i % 3 === 0 ? hour % 24 : ""}
              </span>
            ))}
          </div>
        </>
      )}
      <p className="mt-1.5 text-xs text-muted-foreground">
        Based on typical patterns for this type of venue and time of day.
      </p>
    </section>
  )
}
