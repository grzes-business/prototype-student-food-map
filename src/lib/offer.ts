import type { Offer, Weekday } from "@/data/places"

const DAY_SHORT = ["pon.", "wt.", "śr.", "czw.", "pt.", "sob.", "niedz."]
const WEEKDAYS_EN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

/** Human-friendly day range, e.g. "pon.–pt.", "codziennie", "wt. i czw.". */
export function formatDays(days: Weekday[]): string {
  const sorted = [...days].sort((a, b) => a - b)
  if (sorted.length === 7) return "codziennie"
  const names = sorted.map((d) => DAY_SHORT[d - 1])
  const consecutive = sorted.every((d, i) => i === 0 || d === sorted[i - 1] + 1)
  if (consecutive && sorted.length > 2) return `${names[0]}–${names.at(-1)}`
  return names.length === 1
    ? names[0]
    : `${names.slice(0, -1).join(", ")} i ${names.at(-1)}`
}

export function formatHours(offer: Offer): string {
  return `${offer.from}–${offer.to}`
}

export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${isoDate}T12:00:00`))
}

/** Current weekday and minutes since midnight in Wrocław. */
export function nowInWroclaw(now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Warsaw",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ""
  const weekday = (WEEKDAYS_EN.indexOf(get("weekday")) + 1) as Weekday
  const minutes = Number(get("hour")) * 60 + Number(get("minute"))
  return { weekday, minutes }
}

export const previousDay = (day: Weekday) => (day === 1 ? 7 : day - 1) as Weekday

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + m
}

export function isOfferActive(offer: Offer, now: Date): boolean {
  const { weekday, minutes } = nowInWroclaw(now)
  const from = toMinutes(offer.from)
  const to = toMinutes(offer.to)
  const today = offer.days.includes(weekday)
  if (to > from) return today && minutes >= from && minutes < to
  // Runs past midnight: either started today, or is yesterday's still going.
  return (
    (today && minutes >= from) ||
    (offer.days.includes(previousDay(weekday)) && minutes < to)
  )
}
