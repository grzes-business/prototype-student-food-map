import { CalendarDays, Clock, Footprints, IdCard, MapPin, Navigation } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Place } from "@/data/places"
import {
  formatDays,
  formatHours,
  formatPrice,
  formatValidUntil,
  savingsPercent,
} from "@/lib/offer"

export function PlaceHeader({ place }: { place: Place }) {
  return (
    <div className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={place.logo}
        alt={`${place.name} logo`}
        className="size-12 shrink-0 rounded-xl ring-1 ring-black/5"
      />
      <div className="min-w-0 text-left">
        <p className="truncate font-heading text-base leading-tight font-semibold">
          {place.name}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {place.cuisine}
        </p>
      </div>
    </div>
  )
}

export function OfferDetails({
  place,
  active,
}: {
  place: Place
  active: boolean
}) {
  const { offer } = place
  const savings = savingsPercent(offer)
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${place.coordinates.lat},${place.coordinates.lng}&travelmode=walking`

  return (
    <div className="flex flex-col gap-4 text-left">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="flex min-w-0 items-center gap-1">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">{place.address}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1">
          <Footprints className="size-3.5" />
          {place.walkMinutes} min from Plac Grunwaldzki
        </span>
      </div>

      <section className="rounded-xl bg-muted/70 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
            Student offer
          </span>
          {active ? (
            <Badge className="bg-emerald-500/12 text-emerald-700">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Available now
            </Badge>
          ) : (
            <Badge variant="outline" className="text-muted-foreground">
              Not available right now
            </Badge>
          )}
        </div>

        <h3 className="mt-2 font-heading text-lg leading-snug font-semibold">
          {offer.title}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {offer.description}
        </p>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-semibold tracking-tight tabular-nums">
            {formatPrice(offer.price)}
          </span>
          {offer.regularPrice && (
            <span className="text-sm text-muted-foreground tabular-nums line-through">
              {formatPrice(offer.regularPrice)}
            </span>
          )}
          {savings !== null && (
            <Badge variant="secondary" className="ml-auto bg-background">
              Save {savings}%
            </Badge>
          )}
        </div>
      </section>

      <dl className="grid gap-3 text-sm">
        <DetailRow icon={<CalendarDays />} label="When">
          {formatDays(offer.days)}, {formatHours(offer)}
        </DetailRow>
        <DetailRow icon={<Clock />} label="Valid until">
          {formatValidUntil(offer.validUntil)}
        </DetailRow>
        <DetailRow icon={<IdCard />} label="Conditions">
          {offer.conditions.join(" · ")}
        </DetailRow>
      </dl>

      <div className="flex flex-wrap gap-1.5">
        {offer.tags.map((tag) => (
          <Badge key={tag} variant="outline">
            {tag}
          </Badge>
        ))}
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

function DetailRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex size-4 shrink-0 text-muted-foreground [&_svg]:size-4">
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 font-medium">{children}</dd>
      </div>
    </div>
  )
}
