// MapLibre resolves its web worker relative to its own bundle URL, which breaks
// once Next.js bundles it. We serve the worker from /public instead and point
// MapLibre at it with setWorkerUrl (see src/components/food-map.tsx).
import { copyFileSync, mkdirSync } from "node:fs"

mkdirSync("public/maplibre", { recursive: true })
copyFileSync(
  "node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs",
  "public/maplibre/maplibre-gl-worker.mjs"
)
