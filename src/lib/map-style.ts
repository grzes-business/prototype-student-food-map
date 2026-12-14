import type { StyleSpecification } from "maplibre-gl"

// OpenFreeMap serves free, key-less vector tiles built from OpenStreetMap data.
// We start from its minimal "Positron" style and re-tint it with a warm palette.
export const BASE_STYLE_URL = "https://tiles.openfreemap.org/styles/positron"

const PALETTE = {
  land: "#F5F2EB",
  residential: "#F0ECE3",
  building: "#EAE5DA",
  buildingOutline: "#E0D9CB",
  park: "#E1EAD6",
  wood: "#D6E4CB",
  water: "#C3D9E5",
  waterway: "#AECADA",
  roadMinor: "#FFFFFF",
  roadMajor: "#FFFFFF",
  roadCasing: "#E4DED2",
  path: "#E9E3D7",
  rail: "#DAD4C8",
  labelRoad: "#8C857A",
  labelPlace: "#45403A",
  labelWater: "#5A7E93",
  halo: "#F5F2EB",
}

type Paint = Record<string, unknown>

const PAINT_OVERRIDES: Record<string, Paint> = {
  background: { "background-color": PALETTE.land },
  park: { "fill-color": PALETTE.park },
  water: { "fill-color": PALETTE.water },
  landuse_residential: { "fill-color": PALETTE.residential },
  landcover_wood: { "fill-color": PALETTE.wood },
  waterway: { "line-color": PALETTE.waterway },
  building: {
    "fill-color": PALETTE.building,
    "fill-outline-color": PALETTE.buildingOutline,
  },
  road_area_pier: { "fill-color": PALETTE.land },
  road_pier: { "line-color": PALETTE.land },
  highway_path: { "line-color": PALETTE.path },
  highway_minor: { "line-color": PALETTE.roadMinor, "line-opacity": 1 },
  highway_major_casing: { "line-color": PALETTE.roadCasing },
  highway_major_inner: { "line-color": PALETTE.roadMajor },
  highway_motorway_casing: { "line-color": PALETTE.roadCasing },
  highway_motorway_bridge_casing: { "line-color": PALETTE.roadCasing },
  railway_transit: { "line-color": PALETTE.rail },
  railway_service: { "line-color": PALETTE.rail },
  railway: { "line-color": PALETTE.rail },
  railway_transit_dashline: { "line-color": PALETTE.land },
  railway_service_dashline: { "line-color": PALETTE.land },
  railway_dashline: { "line-color": PALETTE.land },
  "highway-name-path": {
    "text-color": PALETTE.labelRoad,
    "text-halo-color": PALETTE.halo,
  },
  "highway-name-minor": {
    "text-color": PALETTE.labelRoad,
    "text-halo-color": PALETTE.halo,
  },
  "highway-name-major": {
    "text-color": PALETTE.labelRoad,
    "text-halo-color": PALETTE.halo,
  },
  waterway_line_label: {
    "text-color": PALETTE.labelWater,
    "text-halo-color": PALETTE.halo,
  },
  water_name_point_label: {
    "text-color": PALETTE.labelWater,
    "text-halo-color": PALETTE.halo,
  },
  water_name_line_label: {
    "text-color": PALETTE.labelWater,
    "text-halo-color": PALETTE.halo,
  },
}

const HIDDEN_LAYERS = new Set([
  "highway-shield-non-us",
  "highway-shield-us-interstate",
  "road_shield_us",
  "boundary_3",
  "boundary_disputed",
])

/** The base style prefers English names; show the local (Polish) ones instead. */
function withLocalNames(layer: StyleSpecification["layers"][number]) {
  const field = layer.type === "symbol" && layer.layout?.["text-field"]
  if (!field || !JSON.stringify(field).includes("name")) return layer
  return { ...layer, layout: { ...layer.layout, "text-field": ["get", "name"] } } as typeof layer
}

export function customizeStyle(style: StyleSpecification): StyleSpecification {
  return {
    ...style,
    layers: style.layers
      .filter((layer) => !HIDDEN_LAYERS.has(layer.id))
      .map(withLocalNames)
      .map((layer) => {
        const paint = PAINT_OVERRIDES[layer.id]
        if (layer.id.startsWith("label_")) {
          return {
            ...layer,
            paint: {
              ...layer.paint,
              "text-color": PALETTE.labelPlace,
              "text-halo-color": PALETTE.halo,
            },
          } as typeof layer
        }
        if (!paint || layer.type === "hillshade") return layer
        return { ...layer, paint: { ...layer.paint, ...paint } } as typeof layer
      }),
  }
}

export async function loadMapStyle(): Promise<StyleSpecification> {
  const res = await fetch(BASE_STYLE_URL)
  if (!res.ok) throw new Error(`Failed to load map style (${res.status})`)
  return customizeStyle((await res.json()) as StyleSpecification)
}
