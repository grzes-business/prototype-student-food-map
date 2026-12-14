"use client"

import "maplibre-gl/dist/maplibre-gl.css"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { setWorkerUrl, type StyleSpecification } from "maplibre-gl"
import Map, {
  Layer,
  Marker,
  NavigationControl,
  Popup,
  Source,
  type MapRef,
} from "react-map-gl/maplibre"
import { LocateFixed, X } from "lucide-react"

import { AmenityFilters } from "@/components/amenities"
import { OfferDetails, PlaceHeader } from "@/components/offer-details"
import { PlaceLogo } from "@/components/place-logo"
import { ClusterPin, PlacePin } from "@/components/place-pin"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import {
  CATEGORY_LABEL,
  places,
  wroclaw,
  type AmenityKey,
  type Place,
} from "@/data/places"
import { useMediaQuery } from "@/hooks/use-media-query"
import { clusterPlaces, MAX_CLUSTER_ZOOM, type Cluster } from "@/lib/cluster"
import { loadMapStyle } from "@/lib/map-style"
import { isOfferActive } from "@/lib/offer"
import { plural } from "@/lib/plural"

// Served from /public, see scripts/copy-maplibre-worker.mjs
setWorkerUrl("/maplibre/maplibre-gl-worker.mjs")

// Centred between the city centre and Biskupin, so most venues are in view.
const INITIAL_VIEW = { latitude: 51.1035, longitude: 17.045, zoom: 12.8 }
const MOBILE_ZOOM_OFFSET = -1.2

/** The map can't be panned outside the city (plus a small margin for the UI). */
const [WEST, SOUTH, EAST, NORTH] = wroclaw.bounds
const MAX_BOUNDS: [number, number, number, number] = [
  WEST - 0.03,
  SOUTH - 0.02,
  EAST + 0.03,
  NORTH + 0.03,
]

/** Everything except Wrocław, used to fade out the surroundings. */
const OUTSIDE_CITY = {
  type: "Feature" as const,
  properties: {},
  geometry: {
    type: "Polygon" as const,
    coordinates: [
      [
        [16, 50.5],
        [18, 50.5],
        [18, 51.8],
        [16, 51.8],
        [16, 50.5],
      ],
      wroclaw.ring,
    ],
  },
}

const COUNTS: Record<AmenityKey, number> = {
  vegetarian: places.filter((p) => p.amenities.vegetarian).length,
  glutenFree: places.filter((p) => p.amenities.glutenFree).length,
  petFriendly: places.filter((p) => p.amenities.petFriendly).length,
}

/** Height of the pin above its coordinate, so the popup sits just over it. */
const PIN_HEIGHT = 54

function useNow(intervalMs = 60_000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

export function FoodMap() {
  const mapRef = useRef<MapRef>(null)
  const isDesktop = useMediaQuery("(min-width: 768px)")
  const now = useNow()

  const [style, setStyle] = useState<StyleSpecification | null>(null)
  const [styleError, setStyleError] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  // Kept separately so the drawer keeps its content while animating closed.
  const [drawerPlace, setDrawerPlace] = useState<Place | null>(null)
  const [filters, setFilters] = useState<AmenityKey[]>([])

  const initialZoom = INITIAL_VIEW.zoom + (isDesktop ? 0 : MOBILE_ZOOM_OFFSET)
  // Rounded, so clusters are only recomputed when the zoom changes noticeably.
  const [zoom, setZoom] = useState(initialZoom)

  useEffect(() => {
    loadMapStyle()
      .then(setStyle)
      .catch(() => setStyleError(true))
  }, [])

  const activeIds = useMemo(
    () => new Set(
        places
          .filter((p) => p.offers.some((o) => isOfferActive(o, now)))
          .map((p) => p.id)
      ),
    [now]
  )

  const visible = useMemo(
    () => places.filter((p) => filters.every((key) => p.amenities[key])),
    [filters]
  )
  const selected = visible.find((p) => p.id === selectedId) ?? null
  const activeCount = visible.filter((p) => activeIds.has(p.id)).length

  // The selected place always keeps its own pin.
  const clusters = useMemo(
    () => [
      ...clusterPlaces(visible.filter((p) => p.id !== selectedId), zoom),
      ...clusterPlaces(visible.filter((p) => p.id === selectedId), zoom),
    ],
    [visible, selectedId, zoom]
  )

  const select = useCallback(
    (place: Place) => {
      setSelectedId(place.id)
      setDrawerPlace(place)
      mapRef.current?.easeTo({
        center: [place.coordinates.lng, place.coordinates.lat],
        // Close enough that the city limits don't stop the pin from moving into place.
        zoom: Math.max(mapRef.current.getZoom(), 14.5),
        // Desktop: push the pin down so the popup fits above it.
        // Mobile: push the pin up so it stays visible above the drawer.
        offset: isDesktop
          ? [0, Math.max(0, window.innerHeight / 2 - 150)]
          : [0, -window.innerHeight * 0.28],
        duration: 600,
      })
    },
    [isDesktop]
  )

  const clear = useCallback(() => setSelectedId(null), [])

  const openCluster = (cluster: Cluster) => {
    clear()
    const lngs = cluster.places.map((p) => p.coordinates.lng)
    const lats = cluster.places.map((p) => p.coordinates.lat)
    mapRef.current?.fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      { padding: isDesktop ? 140 : 70, maxZoom: MAX_CLUSTER_ZOOM, duration: 700 }
    )
  }

  const toggleFilter = (key: AmenityKey) =>
    setFilters((current) =>
      current.includes(key) ? current.filter((k) => k !== key) : [...current, key]
    )

  const recenter = () => {
    clear()
    mapRef.current?.flyTo({
      center: [INITIAL_VIEW.longitude, INITIAL_VIEW.latitude],
      zoom: initialZoom,
      duration: 900,
    })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && clear()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [clear])

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#F5F2EB]">
      {style ? (
        <Map
          ref={mapRef}
          initialViewState={{ ...INITIAL_VIEW, zoom: initialZoom }}
          onZoom={(e) => setZoom(Math.round(e.viewState.zoom * 4) / 4)}
          mapStyle={style}
          minZoom={10}
          maxZoom={19}
          maxBounds={MAX_BOUNDS}
          dragRotate={false}
          pitchWithRotate={false}
          touchPitch={false}
          attributionControl={{ compact: true }}
          onClick={clear}
          style={{ width: "100%", height: "100%" }}
        >
          <NavigationControl position="bottom-right" showCompass={false} />

          <Source id="outside-city" type="geojson" data={OUTSIDE_CITY}>
            <Layer
              id="outside-city-fill"
              type="fill"
              paint={{ "fill-color": "#EDE8DD", "fill-opacity": 0.8 }}
            />
            <Layer
              id="city-limits"
              type="line"
              paint={{ "line-color": "#A79E8C", "line-width": 1.5 }}
            />
          </Source>

          {clusters.map((cluster) => {
            const [place] = cluster.places
            const single = cluster.places.length === 1
            return (
              <Marker
                key={single ? place.id : `cluster-${place.id}`}
                longitude={cluster.lng}
                latitude={cluster.lat}
                anchor={single ? "bottom" : "center"}
                style={{ zIndex: place.id === selectedId ? 2 : 1 }}
              >
                {single ? (
                  <PlacePin
                    place={place}
                    selected={place.id === selectedId}
                    active={activeIds.has(place.id)}
                    onSelect={() => select(place)}
                  />
                ) : (
                  <ClusterPin
                    count={cluster.places.length}
                    activeCount={cluster.places.filter((p) => activeIds.has(p.id)).length}
                    onSelect={() => openCluster(cluster)}
                  />
                )}
              </Marker>
            )
          })}

          {isDesktop && selected && (
            <Popup
              key={selected.id}
              longitude={selected.coordinates.lng}
              latitude={selected.coordinates.lat}
              anchor="bottom"
              offset={PIN_HEIGHT + 8}
              closeButton={false}
              closeOnClick={false}
              maxWidth="none"
              className="offer-popup"
              // Markers carry an inline z-index, so the popup needs one too.
              style={{ zIndex: 10 }}
            >
              <div className="relative max-h-[calc(100dvh-236px)] w-[360px] overflow-y-auto rounded-2xl bg-popover p-4 text-popover-foreground shadow-[0_2px_6px_rgba(30,25,15,0.06),0_24px_48px_-12px_rgba(30,25,15,0.28)] ring-1 ring-black/5 animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-2 duration-200">
                <div className="mb-4 flex items-start justify-between gap-2">
                  <PlaceHeader place={selected} />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="-mt-1 -mr-2 text-muted-foreground"
                    onClick={clear}
                    aria-label="Zamknij"
                  >
                    <X />
                  </Button>
                </div>
                <OfferDetails place={selected} now={now} />
              </div>
            </Popup>
          )}
        </Map>
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
          {styleError ? "Nie udało się wczytać mapy. Sprawdź połączenie." : "Wczytuję mapę…"}
        </div>
      )}

      {/* Floating header */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-4">
        <div className="flex min-w-0 flex-col items-start gap-2">
          <div className="pointer-events-auto rounded-2xl bg-background/85 px-4 py-3 shadow-[0_8px_24px_-12px_rgba(30,25,15,0.3)] ring-1 ring-black/5 backdrop-blur-md">
            <h1 className="font-heading text-[15px] leading-tight font-semibold">
              Student Eats
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {plural(visible.length, "lokal", "lokale", "lokali")} z promocjami we Wrocławiu
              <span className="mx-1.5">·</span>
              <span className="inline-flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                {activeCount} teraz
              </span>
            </p>
          </div>
          {/* On mobile the filters would cover the selected pin above the drawer. */}
          {(isDesktop || !selected) && (
            <div className="pointer-events-auto">
              <AmenityFilters selected={filters} counts={COUNTS} onToggle={toggleFilter} />
            </div>
          )}
        </div>
        <Button
          variant="outline"
          size="icon-lg"
          className="pointer-events-auto rounded-xl border-0 bg-background/85 shadow-[0_8px_24px_-12px_rgba(30,25,15,0.3)] ring-1 ring-black/5 backdrop-blur-md"
          onClick={recenter}
          aria-label="Pokaż cały Wrocław"
        >
          <LocateFixed />
        </Button>
      </header>

      {/* Mobile: bottom drawer */}
      {!isDesktop && (
        <Drawer
          open={selected !== null}
          onOpenChange={(open) => !open && clear()}
          showSwipeHandle
        >
          <DrawerContent>
            {drawerPlace && (
              <>
                <DrawerHeader className="pb-3 text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
                  <div className="flex items-center gap-3">
                    <PlaceLogo
                      place={drawerPlace}
                      className="size-12 rounded-xl ring-1 ring-black/5"
                    />
                    <div className="min-w-0">
                      <DrawerTitle className="truncate text-base font-semibold">
                        {drawerPlace.name}
                      </DrawerTitle>
                      <DrawerDescription className="truncate text-xs">
                        {CATEGORY_LABEL[drawerPlace.category]}
                      </DrawerDescription>
                    </div>
                  </div>
                </DrawerHeader>
                <div className="overflow-y-auto px-4 pt-1 pb-[max(1rem,env(safe-area-inset-bottom))]">
                  <OfferDetails place={drawerPlace} now={now} />
                </div>
              </>
            )}
          </DrawerContent>
        </Drawer>
      )}
    </div>
  )
}
