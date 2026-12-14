import type { Category, Place, Weekday } from "@/data/places"
import { nowInWroclaw, previousDay } from "@/lib/offer"

// There is no free source of measured foot traffic, so this is a model: typical
// meal-time peaks for the kind of venue, cut to its opening hours. The UI must
// always label it as an estimate.

export type CrowdLevel = "quiet" | "moderate" | "busy"

type Peak = { at: number; width: number; height: number }

const WEEKDAY_PEAKS: Record<Category, Peak[]> = {
  RESTAURACJA: [
    { at: 13.5, width: 1.2, height: 0.75 },
    { at: 19, width: 1.5, height: 0.7 },
  ],
  FAST_FOOD: [
    { at: 13, width: 1.4, height: 0.9 },
    { at: 18, width: 1.4, height: 0.6 },
  ],
  KAWIARNIA: [
    { at: 10, width: 1.2, height: 0.5 },
    { at: 16, width: 1.8, height: 0.75 },
  ],
  BAR: [{ at: 21, width: 2, height: 0.6 }],
}

const WEEKEND_PEAKS: Record<Category, Peak[]> = {
  RESTAURACJA: [
    { at: 14.5, width: 1.6, height: 0.85 },
    { at: 19, width: 1.6, height: 0.85 },
  ],
  FAST_FOOD: [
    { at: 14, width: 2, height: 0.75 },
    { at: 19, width: 1.6, height: 0.7 },
  ],
  KAWIARNIA: [{ at: 14.5, width: 2.5, height: 0.9 }],
  BAR: [{ at: 22, width: 2.4, height: 0.95 }],
}

function estimate(category: Category, day: Weekday, hour: number): number {
  // Friday and Saturday are the big nights out; Sunday evening isn't.
  const weekend =
    category === "BAR" ? day === 5 || day === 6 : day >= 6 || (day === 5 && hour >= 17)
  const peaks = (weekend ? WEEKEND_PEAKS : WEEKDAY_PEAKS)[category]
  const load = peaks.reduce(
    (sum, p) => sum + p.height * Math.exp(-((hour - p.at) ** 2) / (2 * p.width ** 2)),
    0.1
  )
  return Math.min(1, load)
}

function toLevel(load: number): CrowdLevel {
  if (load < 0.4) return "quiet"
  return load < 0.65 ? "moderate" : "busy"
}

export type CrowdHour = { hour: number; load: number; level: CrowdLevel }

export type CrowdDay = {
  hours: CrowdHour[]
  /** Hour slot we're in, null when the venue is closed now. */
  currentHour: number | null
  /** Busy stretches as [from, to) hours. */
  busy: [number, number][]
}

export function crowdToday(place: Place, now: Date): CrowdDay {
  const { weekday, minutes } = nowInWroclaw(now)
  let day = weekday
  let time = minutes / 60

  // After midnight the previous evening may still be going.
  const yesterday = place.hours[previousDay(weekday) - 1]
  if (yesterday && time + 24 < yesterday[1]) {
    day = previousDay(weekday)
    time += 24
  }

  const open = place.hours[day - 1]
  if (!open) return { hours: [], currentHour: null, busy: [] }

  const hours: CrowdHour[] = []
  for (let hour = Math.floor(open[0]); hour < open[1]; hour++) {
    const load = estimate(place.category, day, hour + 0.5)
    hours.push({ hour, load, level: toLevel(load) })
  }

  const busy: [number, number][] = []
  for (const { hour, level } of hours) {
    if (level !== "busy") continue
    const last = busy.at(-1)
    if (last && last[1] === hour) last[1] = hour + 1
    else busy.push([hour, hour + 1])
  }

  return {
    hours,
    currentHour: time >= open[0] && time < open[1] ? Math.floor(time) : null,
    busy,
  }
}
