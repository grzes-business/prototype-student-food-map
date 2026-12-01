import type { Offer, Weekday } from "@/data/places"

const DAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const DAY_LONG = [
  "Mondays",
  "Tuesdays",
  "Wednesdays",
  "Thursdays",
  "Fridays",
  "Saturdays",
  "Sundays",
]

/** Human-friendly day range, e.g. "Mon–Fri", "Every day", "Tue & Thu". */
export function formatDays(days: Weekday[]): string {
  const sorted = [...days].sort((a, b) => a - b)
  if (sorted.length === 7) return "Every day"
  if (sorted.length === 1) return DAY_LONG[sorted[0] - 1]
  const consecutive = sorted.every((d, i) => i === 0 || d === sorted[i - 1] + 1)
  if (consecutive && sorted.length > 2) {
    return `${DAY_SHORT[sorted[0] - 1]}–${DAY_SHORT[sorted.at(-1)! - 1]}`
  }
  const names = sorted.map((d) => DAY_SHORT[d - 1])
  return names.length === 2
    ? names.join(" & ")
    : `${names.slice(0, -1).join(", ")} & ${names.at(-1)}`
}

export function formatHours(offer: Offer): string {
  const to = offer.to === "23:59" ? "midnight" : offer.to
  return `${offer.from}–${to}`
}

export function formatPrice(pln: number): string {
  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency: "PLN",
    minimumFractionDigits: Number.isInteger(pln) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(pln)
}

export function formatValidUntil(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${isoDate}T12:00:00`))
}

export function savingsPercent(offer: Offer): number | null {
  if (!offer.regularPrice) return null
  return Math.round((1 - offer.price / offer.regularPrice) * 100)
}

/** Current weekday and minutes since midnight in Wrocław. */
function nowInWroclaw(now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Warsaw",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ""
  const weekday = (DAY_SHORT.indexOf(get("weekday")) + 1) as Weekday
  const minutes = Number(get("hour")) * 60 + Number(get("minute"))
  return { weekday, minutes }
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + m
}

export function isOfferActive(offer: Offer, now = new Date()): boolean {
  if (new Date(`${offer.validUntil}T23:59:59`) < now) return false
  const { weekday, minutes } = nowInWroclaw(now)
  return (
    offer.days.includes(weekday) &&
    minutes >= toMinutes(offer.from) &&
    minutes <= toMinutes(offer.to)
  )
}
