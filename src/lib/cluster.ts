import type { Place } from "@/data/places"

/** Pins closer than this on screen are merged. */
const RADIUS_PX = 46
/** From this zoom on every pin is shown, even if some overlap. */
export const MAX_CLUSTER_ZOOM = 17

export type Cluster = { places: Place[]; lng: number; lat: number }

/** Web Mercator position in pixels at the given zoom (MapLibre uses 512 px tiles). */
function project({ lng, lat }: Place["coordinates"], zoom: number) {
  const size = 512 * 2 ** zoom
  const sin = Math.sin((lat * Math.PI) / 180)
  return {
    x: (lng / 360 + 0.5) * size,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size,
  }
}

/** Greedy screen-space clustering; plenty for the ~60 places we have. */
export function clusterPlaces(places: Place[], zoom: number): Cluster[] {
  const clusters: { x: number; y: number; places: Place[] }[] = []
  for (const place of places) {
    const { x, y } = project(place.coordinates, zoom)
    const near =
      zoom < MAX_CLUSTER_ZOOM
        ? clusters.find((c) => Math.hypot(c.x - x, c.y - y) < RADIUS_PX)
        : undefined
    if (near) near.places.push(place)
    else clusters.push({ x, y, places: [place] })
  }
  const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length
  return clusters.map((c) => ({
    places: c.places,
    lng: mean(c.places.map((p) => p.coordinates.lng)),
    lat: mean(c.places.map((p) => p.coordinates.lat)),
  }))
}
