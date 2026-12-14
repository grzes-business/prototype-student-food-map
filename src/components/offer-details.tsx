import { MapPin, Navigation } from "lucide-react"

import { AmenityList } from "@/components/amenities"
import { CrowdChart } from "@/components/crowd-chart"
import { PlaceLogo } from "@/components/place-logo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CATEGORY_LABEL, type Offer, type Place } from "@/data/places"
import { formatDate, formatDays, formatHours, isOfferActive } from "@/lib/offer"

export function PlaceHeader({ place }: { place: Place }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <PlaceLogo place={place} className="size-12 rounded-xl ring-1 ring-black/5" />
      <div className="min-w-0 text-left">
        <p className="truncate font-heading text-base leading-tight font-semibold">
          {place.name}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {CATEGORY_LABEL[place.category]}
        </p>
      </div>
    </div>
  )
}

export function OfferDetails({ place, now }: { place: Place; now: Date }) {
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${place.coordinates.lat},${place.coordinates.lng}`
  // Offers running right now go first.
  const offers = place.offers
    .map((offer) => ({ offer, active: isOfferActive(offer, now) }))
    .sort((a, b) => Number(b.active) - Number(a.active))
  const oldestCheck = place.offers.map((o) => o.verifiedAt).sort()[0]

  return (
    <div className="flex flex-col gap-4 text-left">
      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        <MapPin className="size-3.5 shrink-0" />
        <span className="truncate">{place.address}</span>
      </p>

      <section>
        <ul className="divide-y divide-border">
          {offers.map(({ offer, active }) => (
            <OfferRow key={offer.id} offer={offer} active={active} />
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted-foreground">
          Illustrative photos. Offers sourced from{" "}
          <a
            href={place.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:text-foreground"
          >
            tanioteraz.pl
          </a>
          , last checked {formatDate(oldestCheck)}. Check with the venue for current offers.
        </p>
      </section>

      <div className="border-t pt-4">
        <CrowdChart place={place} now={now} />
      </div>
      <div className="border-t pt-4">
        <AmenityList amenities={place.amenities} />
      </div>

      <Button
        size="lg"
        className="w-full"
        nativeButton={false}
        render={<a href={directionsUrl} target="_blank" rel="noreferrer" />}
      >
        <Navigation data-icon="inline-start" />
        Get directions
      </Button>
    </div>
  )
}

function OfferRow({ offer, active }: { offer: Offer; active: boolean }) {
  return (
    <li className="flex gap-3 py-3 first:pt-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={offer.photo} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-heading text-sm leading-snug font-semibold">{offer.title}</h3>
          {offer.value && (
            <span className="shrink-0 text-sm font-semibold whitespace-nowrap tabular-nums">
              {offer.value}
            </span>
          )}
        </div>
        <p className="mt-0.5 text-xs font-medium">
          {formatDays(offer.days)}, {formatHours(offer)}
        </p>
        {offer.description && (
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {offer.description}
          </p>
        )}
        {(active || offer.studentsOnly) && (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {active && (
              <Badge className="bg-emerald-500/12 text-emerald-700">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Available now
              </Badge>
            )}
            {offer.studentsOnly && <Badge variant="secondary">Student ID required</Badge>}
          </div>
        )}
      </div>
    </li>
  )
}
