// Builds src/data/places.json and src/data/wroclaw.json from:
//  - promocje.json (export from tanioteraz.pl, used with the owner's permission)
//  - public tanioteraz.pl venue pages (which photo belongs to which promotion)
//  - OpenStreetMap (diet, dogs, opening hours, city boundary; ODbL)
// Logos and photos are downloaded to /public so the app doesn't hotlink them.
//
// Run: node scripts/import-promocje.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname } from "node:path"

const SITE = "https://www.tanioteraz.pl"
const HEADERS = { "User-Agent": "student-food-map-prototype/0.1" }

/** Not food or drink: massages and a children's play area. */
const EXCLUDED_TITLES = new Set(["Happy Hour", "Wejście na bawialnię 50% taniej"])

/** Promotions whose price/discount in the export is a placeholder, not a real value. */
const OVERRIDES = {
  "Cuba Libre 1+1": { label: "1+1" },
  "Aperitivo Spritz 1+1": { label: "1+1" },
  "Spritz 1+1 gratis": { label: "1+1" },
  "Passion Fruit 1+1 (drugi gratis)": { label: "1+1" },
  "Darmową kawa do deseru": { label: "Gratis", title: "Darmowa kawa do deseru" },
  "Wszystkie napoje alkoholowe i bezalkoholowe 2za1": { label: "2 za 1" },
  "2 szprycery w cenie 1": { label: "2 za 1" },
  "2 radlery w cenie 1": { label: "2 za 1" },
  "Jary 2+1": { label: "2+1" },
  "Oferta obiadowa": { label: "Zupa 6 zł" },
  "Shot wódki do Tatara": { label: null },
  "Shot henesy": { label: null },
}

/** Vegetarian options stated in the promotion itself. */
const VEGETARIAN_TEXT = /wege|wegetaria|roślinna|bezmięsn|margherita/i

const FALLBACK_PHOTO = {
  lunch: "obiad-2", drinki: "koktajl-1", azja: "tajskie-1", piwo: "piwo-1", pizza: "pizza-1",
  kawa: "kawa-1", inne: "lemoniada-2", burger: "burger-1", jedzenie: "pierogi-1", rozrywka: "bilard-1",
}

const DEFAULT_HOURS = { RESTAURACJA: [12, 22], BAR: [16, 24], FAST_FOOD: [11, 21], KAWIARNIA: [8, 20] }

async function get(url, init = {}, retries = 4) {
  const res = await fetch(url, { ...init, headers: HEADERS })
  if (res.status >= 500 && retries > 0) {
    // The public Overpass server is often briefly overloaded.
    await new Promise((resolve) => setTimeout(resolve, 10_000))
    return get(url, init, retries - 1)
  }
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return res
}

async function download(path) {
  const file = `public${path}`
  if (existsSync(file)) return
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, Buffer.from(await (await get(SITE + path)).arrayBuffer()))
}

const slugify = (s) =>
  s.replace(/[łŁ]/g, "l").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
const compact = (s) => slugify(s).replaceAll("-", "")

const metres = (a, b) =>
  Math.hypot((a.lat - b.lat) * 111_320, (a.lng - b.lng) * 111_320 * Math.cos((a.lat * Math.PI) / 180))

const toHours = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number)
  return h + m / 60
}

/** Parses the simple subset of OSM opening_hours used here into [open, close] per weekday (Mon first). */
function parseOpeningHours(value) {
  const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]
  const day = "(?:Mo|Tu|We|Th|Fr|Sa|Su)"
  const time = "\\d{2}:\\d{2}(?:-\\d{2}:\\d{2}|\\+)"
  const text = value.replace(/\s*-\s*/g, "-").replace(/\s*,\s*/g, ",")
  const rule = new RegExp(`(${day}(?:[-,]${day})*)?\\s*(${time}(?:,${time})*)`, "g")
  const week = Array(7).fill(null)
  for (const [, days, times] of text.matchAll(rule)) {
    const indexes = new Set()
    for (const part of (days ?? "Mo-Su").split(",")) {
      const [a, b = a] = part.split("-").map((d) => DAYS.indexOf(d))
      for (let i = a; ; i = (i + 1) % 7) {
        indexes.add(i)
        if (i === b) break
      }
    }
    for (const range of times.split(",")) {
      const [from, to] = range.split("-")
      const open = toHours(from.replace("+", ""))
      let close = to ? toHours(to) : 24
      if (open === 0 && close <= 6) continue // tail of the previous night
      if (close <= open) close += 24
      for (const i of indexes) week[i] = merge(week[i], [open, close])
    }
  }
  return week.some(Boolean) ? week : null
}

function merge(a, b) {
  return a ? [Math.min(a[0], b[0]), Math.max(a[1], b[1])] : b
}

const { promotions } = JSON.parse(readFileSync("promocje.json", "utf8"))

const overpassQuery = `[out:json][timeout:60];
nwr["amenity"~"^(restaurant|bar|pub|cafe|fast_food|nightclub)$"]["name"](51.04,16.80,51.21,17.18);
out center tags;`
const osm = (
  await (
    await get("https://overpass-api.de/api/interpreter", {
      method: "POST",
      body: new URLSearchParams({ data: overpassQuery }),
    })
  ).json()
).elements.map((e) => ({ tags: e.tags, lat: e.lat ?? e.center.lat, lng: e.lon ?? e.center.lon }))

function findInOsm(venue) {
  const name = compact(venue.venue_name)
  return osm
    .map((e) => ({ ...e, name: compact(e.tags.name), distance: metres(venue, e) }))
    .filter((e) => e.distance < 60 && e.name && (name.includes(e.name) || e.name.includes(name)))
    .sort((a, b) => a.distance - b.distance)[0]?.tags
}

const sitemap = await (await get(`${SITE}/sitemap.xml`)).text()
const pages = new Map()
async function venuePage(name) {
  const slug = slugify(name)
  if (!pages.has(slug)) {
    const url = `${SITE}/wroclaw/lokal/${slug}`
    const html = sitemap.includes(`<loc>${url}</loc>`) ? await (await get(url)).text() : null
    pages.set(slug, html && { url, items: html.split("<li").filter((li) => li.includes("?oferta=")) })
  }
  return pages.get(slug)
}

function photoFor(promo, page) {
  const item =
    page?.items.find((li) => li.includes(promo.promotion_id)) ??
    page?.items.find((li) => li.includes(`>${promo.title}<`))
  return item?.match(/src="(\/photos\/[^"]+)"/)?.[1] ?? `/photos/${FALLBACK_PHOTO[promo.kind]}.webp`
}

const diet = (value) =>
  value === undefined ? null : value !== "no"

const venues = new Map()
for (const promo of promotions) {
  if (EXCLUDED_TITLES.has(promo.title)) continue
  if (!venues.has(promo.venue_id)) venues.set(promo.venue_id, [])
  venues.get(promo.venue_id).push(promo)
}

const places = []
for (const [id, promos] of venues) {
  const venue = promos[0]
  const page = await venuePage(venue.venue_name)
  const tags = findInOsm(venue) ?? {}
  if (venue.logo) await download(venue.logo)

  const offers = []
  for (const p of promos) {
    const photo = photoFor(p, page)
    await download(photo)
    const override = OVERRIDES[p.title]
    const price = p.price_pln === null ? null : `${/\bod \d/.test(p.title) ? "od " : ""}${String(p.price_pln).replace(".", ",").replace(/,(\d)$/, ",$10")} zł`
    offers.push({
      id: p.promotion_id,
      title: override?.title ?? p.title,
      description: p.description,
      value: override ? override.label : (price ?? (p.discount_pct ? `−${p.discount_pct}%` : null)),
      photo,
      days: p.days,
      from: p.start_time.slice(0, 5),
      to: p.end_time.slice(0, 5),
      studentsOnly: /student|legitymacj/i.test(`${p.title} ${p.description ?? ""}`),
      verifiedAt: p.last_verified_at.slice(0, 10),
    })
  }

  const osmHours = tags.opening_hours ? parseOpeningHours(tags.opening_hours) : null
  const hours = osmHours ?? Array(7).fill(DEFAULT_HOURS[venue.category])
  for (const o of offers) {
    const from = toHours(o.from)
    const to = toHours(o.to)
    for (const d of o.days) hours[d - 1] = merge(hours[d - 1], [from, to <= from ? to + 24 : to])
  }

  const vegetarianInText = promos.some((p) => VEGETARIAN_TEXT.test(`${p.title} ${p.description ?? ""}`))
  const vegetarianInOsm =
    tags["diet:vegan"] && tags["diet:vegan"] !== "no" ? true : diet(tags["diet:vegetarian"])
  places.push({
    id,
    name: venue.venue_name,
    category: venue.category,
    logo: venue.logo,
    address: venue.address.replace(/(, \d{2}-\d{3})?,? Wrocław$/, "") || "Wrocław",
    coordinates: { lat: venue.lat, lng: venue.lng },
    sourceUrl: page?.url ?? SITE,
    // true / false when a source says so, null when nobody has said anything.
    amenities: {
      vegetarian: vegetarianInText || vegetarianInOsm,
      glutenFree: diet(tags["diet:gluten_free"]),
      petFriendly: diet(tags.dog),
    },
    hours,
    offers,
  })
}
places.sort((a, b) => a.name.localeCompare(b.name, "pl"))
writeFileSync("src/data/places.json", JSON.stringify(places, null, 2) + "\n")

const [city] = await (
  await get(
    "https://nominatim.openstreetmap.org/search?city=Wroc%C5%82aw&country=Poland&format=jsonv2&polygon_geojson=1&polygon_threshold=0.0008&limit=1"
  )
).json()
const [south, north, west, east] = city.boundingbox.map(Number)
writeFileSync(
  "src/data/wroclaw.json",
  JSON.stringify({ bounds: [west, south, east, north], ring: city.geojson.coordinates[0] }) + "\n"
)

const count = (key) => places.filter((p) => p.amenities[key]).length
console.log(
  `${places.length} places, ${places.flatMap((p) => p.offers).length} offers;`,
  `vegetarian ${count("vegetarian")}, gluten-free ${count("glutenFree")}, pets ${count("petFriendly")}`
)
