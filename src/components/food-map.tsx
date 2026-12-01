"use client"

import "maplibre-gl/dist/maplibre-gl.css"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { setWorkerUrl, type StyleSpecification } from "maplibre-gl"
import Map, {
  Marker,
  NavigationControl,
  Popup,
  type MapRef,
} from "react-map-gl/maplibre"
import { LocateFixed, X } from "lucide-react"

import { OfferDetails, PlaceHeader } from "@/components/offer-details"
import { PlacePin } from "@/components/place-pin"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { PLAC_GRUNWALDZKI, places, type Place } from "@/data/places"
import { useMediaQuery } from "@/hooks/use-media-query"
import { loadMapStyle } from "@/lib/map-style"
import { isOfferActive } from "@/lib/offer"

// Served from /public, see scripts/copy-maplibre-worker.mjs
setWorkerUrl("/maplibre/maplibre-gl-worker.mjs")

const INITIAL_VIEW = {
  latitude: PLAC_GRUNWALDZKI.lat - 0.0003,
  longitude: PLAC_GRUNWALDZKI.lng + 0.0004,
  zoom: 15.6,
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

  useEffect(() => {
    loadMapStyle()
      .then(setStyle)
      .catch(() => setStyleError(true))
  }, [])

  const activeIds = useMemo(
    () => new Set(places.filter((p) => isOfferActive(p.offer, now)).map((p) => p.id)),
    [now]
  )

  const selected = places.find((p) => p.id === selectedId) ?? null

  const select = useCallback(
    (place: Place) => {
      setSelectedId(place.id)
      setDrawerPlace(place)
      mapRef.current?.easeTo({
        center: [place.coordinates.lng, place.coordinates.lat],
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

  const recenter = () => {
    clear()
    mapRef.current?.flyTo({
      center: [INITIAL_VIEW.longitude, INITIAL_VIEW.latitude],
      zoom: isDesktop ? INITIAL_VIEW.zoom : INITIAL_VIEW.zoom - 0.6,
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
          initialViewState={{
            ...INITIAL_VIEW,
            // Mobile: zoom out a bit and shift north so the header doesn't cover pins.
            latitude: isDesktop ? INITIAL_VIEW.latitude : INITIAL_VIEW.latitude + 0.0007,
            zoom: isDesktop ? INITIAL_VIEW.zoom : INITIAL_VIEW.zoom - 0.6,
          }}
          mapStyle={style}
          minZoom={12}
          maxZoom={19}
          maxBounds={[16.85, 51.03, 17.25, 51.19]}
          dragRotate={false}
          pitchWithRotate={false}
          touchPitch={false}
          attributionControl={{ compact: true }}
          onClick={clear}
          style={{ width: "100%", height: "100%" }}
        >
          <NavigationControl position="bottom-right" showCompass={false} />

          {places.map((place) => (
            <Marker
              key={place.id}
              longitude={place.coordinates.lng}
              latitude={place.coordinates.lat}
              anchor="bottom"
              style={{ zIndex: place.id === selectedId ? 2 : 1 }}
            >
              <PlacePin
                place={place}
                selected={place.id === selectedId}
                active={activeIds.has(place.id)}
                onSelect={() => select(place)}
              />
            </Marker>
          ))}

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
              <div className="relative max-h-[calc(100dvh-200px)] w-[360px] overflow-y-auto rounded-2xl bg-popover p-4 text-popover-foreground shadow-[0_2px_6px_rgba(30,25,15,0.06),0_24px_48px_-12px_rgba(30,25,15,0.28)] ring-1 ring-black/5 animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-2 duration-200">
                <div className="mb-4 flex items-start justify-between gap-2">
                  <PlaceHeader place={selected} />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="-mt-1 -mr-2 text-muted-foreground"
                    onClick={clear}
                    aria-label="Close"
                  >
                    <X />
                  </Button>
                </div>
                <OfferDetails place={selected} active={activeIds.has(selected.id)} />
              </div>
            </Popup>
          )}
        </Map>
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
          {styleError ? "Couldn’t load the map. Check your connection." : "Loading map…"}
        </div>
      )}

      {/* Floating header */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-4">
        <div className="pointer-events-auto rounded-2xl bg-background/85 px-4 py-3 shadow-[0_8px_24px_-12px_rgba(30,25,15,0.3)] ring-1 ring-black/5 backdrop-blur-md">
          <h1 className="font-heading text-[15px] leading-tight font-semibold">
            Student Eats
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {places.length} deals around Plac Grunwaldzki
            <span className="mx-1.5">·</span>
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              {activeIds.size} available now
            </span>
          </p>
        </div>
        <Button
          variant="outline"
          size="icon-lg"
          className="pointer-events-auto rounded-xl border-0 bg-background/85 shadow-[0_8px_24px_-12px_rgba(30,25,15,0.3)] ring-1 ring-black/5 backdrop-blur-md"
          onClick={recenter}
          aria-label="Back to Plac Grunwaldzki"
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
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={drawerPlace.logo}
                      alt=""
                      className="size-12 shrink-0 rounded-xl ring-1 ring-black/5"
                    />
                    <div className="min-w-0">
                      <DrawerTitle className="truncate text-base font-semibold">
                        {drawerPlace.name}
                      </DrawerTitle>
                      <DrawerDescription className="truncate text-xs">
                        {drawerPlace.cuisine}
                      </DrawerDescription>
                    </div>
                  </div>
                </DrawerHeader>
                <div className="overflow-y-auto px-4 pt-1 pb-[max(1rem,env(safe-area-inset-bottom))]">
                  <OfferDetails
                    place={drawerPlace}
                    active={activeIds.has(drawerPlace.id)}
                  />
                </div>
              </>
            )}
          </DrawerContent>
        </Drawer>
      )}
    </div>
  )
}
